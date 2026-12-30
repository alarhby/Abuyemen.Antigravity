import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import Parser from 'rss-parser';
import { JSDOM } from 'jsdom';
import * as crypto from 'crypto';
import { NewsSource, Prisma } from '@prisma/client';
import { NewsService } from './news.service';
import { SettingsService } from './settings.service';

interface NewsItemFromFeed {
  title?: string;
  link?: string;
  guid?: string;
  pubDate?: string;
  isoDate?: string;
  summary?: string;
  content?: string;
  contentEncoded?: string;
  contentSnippet?: string;
  enclosure?: {
    url?: string;
    type?: string;
  };
  mediaContent?: Array<{
    $: {
      url?: string;
      type?: string;
      medium?: string;
    };
  }>;
}

@Injectable()
export class FetcherService {
  private readonly logger = new Logger(FetcherService.name);
  private parser: Parser<object, NewsItemFromFeed>;

  constructor(
    private prisma: PrismaService,
    private newsService: NewsService,
    private settingsService: SettingsService,
  ) {
    this.parser = new Parser({
      customFields: {
        item: [
          ['media:content', 'mediaContent', { keepArray: true }],
          ['enclosure', 'enclosure'],
          ['content:encoded', 'contentEncoded'],
          ['encoded', 'contentEncoded'],
        ],
      },
    });
  }

  // --- Decoding & Fetching Helpers ---

  private decodeBuffer(buffer: ArrayBuffer, contentType: string, url: string): string {
    const bytes = new Uint8Array(buffer);
    const headAscii = Buffer.from(bytes.subarray(0, Math.min(bytes.length, 4096))).toString('latin1');

    // 1. Detect declared charset from HTTP header, XML declaration, or HTML meta tag
    let charset = '';
    const headerMatch = contentType.match(/charset=([^;\s"']+)/i);
    if (headerMatch) {
      charset = headerMatch[1].trim().toLowerCase();
    }
    if (!charset) {
      const xmlMatch = headAscii.match(/<\?xml[^>]+encoding=["']([^"']+)["']/i);
      if (xmlMatch) {
        charset = xmlMatch[1].trim().toLowerCase();
      }
    }
    if (!charset) {
      const metaMatch = headAscii.match(/<meta[^>]+charset=["']?([^"'\s/>;]+)/i);
      if (metaMatch) {
        charset = metaMatch[1].trim().toLowerCase();
      }
    }

    // Normalize common Arabic charset aliases
    if (charset === 'cp1256' || charset === 'arabic') {
      charset = 'windows-1256';
    } else if (charset === 'utf8') {
      charset = 'utf-8';
    }

    // Known legacy windows-1256 Yemeni news sites
    if (!charset && (url.includes('marebpress.net') || url.includes('yemensky.com'))) {
      charset = 'windows-1256';
    }

    const tryDecode = (enc: string): string => {
      try {
        return new TextDecoder(enc).decode(buffer);
      } catch {
        return new TextDecoder('utf-8').decode(buffer);
      }
    };

    const primary = tryDecode(charset || 'utf-8');

    const countBad = (s: string) => (s.match(/\uFFFD/g) || []).length;
    const countArabic = (s: string) => (s.match(/[\u0600-\u06FF]/g) || []).length;
    // Detect UTF-8 Arabic bytes mistakenly decoded as windows-1256 (0xD8='ط', 0xD9='ظ' followed by symbols/Urdu chars)
    const countWin1256Mojibake = (s: string) =>
      (s.match(/[طظ][§£µ°±©®„…ƒ^¨´¬¹²³«»•·–—پٹچڈڑژکگںھے]/g) || []).length;

    // 2. If primary was decoded as windows-1256 (e.g. server falsely declared windows-1256 on a UTF-8 feed),
    // rescue by switching back to UTF-8 whenever mojibake patterns appear.
    if (charset === 'windows-1256' && countWin1256Mojibake(primary) >= 3) {
      const utf8 = tryDecode('utf-8');
      if (countWin1256Mojibake(utf8) < countWin1256Mojibake(primary)) {
        this.logger.log(`Rescued UTF-8 feed falsely declared as windows-1256 for ${url}`);
        return utf8;
      }
    }

    // 3. Auto-rescue: if UTF-8 decoding produced substantial replacement chars (>= 5 U+FFFD),
    // try windows-1256 ONLY if it produces clean Arabic without UTF-8-as-win1256 mojibake.
    const primaryBad = countBad(primary);
    if (primaryBad >= 5 && charset !== 'windows-1256') {
      const win1256 = tryDecode('windows-1256');
      const winBad = countBad(win1256);
      const winMojibake = countWin1256Mojibake(win1256);
      if (
        winBad < primaryBad &&
        winMojibake < 3 &&
        countArabic(win1256) > countArabic(primary)
      ) {
        this.logger.log(`Auto-detected windows-1256 encoding for ${url} (rescued ${primaryBad} replacement chars)`);
        return win1256;
      }
    }

    return primary;
  }

  private async fetchText(
    url: string,
    signal?: AbortSignal,
    timeoutMs = 15000,
  ): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer);
        throw new Error('Aborted');
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        redirect: 'follow',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept:
            'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'ar-YE,ar;q=0.9,en-US;q=0.7,en;q=0.3',
        },
      });

      if (!response.ok) throw new Error(`Fetch failed: ${response.status}`);

      const buffer = await response.arrayBuffer();
      const contentType = response.headers.get('content-type') || '';
      return this.decodeBuffer(buffer, contentType, url);
    } finally {
      clearTimeout(timer);
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
    }
  }

  private stripHtml(html: string): string {
    if (!html) return '';
    return html.replace(/<[^>]*>?/gm, '');
  }

  /**
   * Clean HTML content by removing unnecessary elements like scripts, styles, empty divs, etc.
   * This ensures only the actual article content is saved to the database.
   */
  private cleanHtmlContent(html: string): string {
    if (!html) return '';

    try {
      const dom = new JSDOM(html);
      const doc = dom.window.document;
      const body = doc.body;

      if (!body) return html;

      // Remove script tags
      body.querySelectorAll('script').forEach((el) => el.remove());

      // Remove style tags
      body.querySelectorAll('style').forEach((el) => el.remove());

      // Remove noscript tags
      body.querySelectorAll('noscript').forEach((el) => el.remove());

      // Remove iframe tags (often ads or tracking)
      body.querySelectorAll('iframe').forEach((el) => el.remove());

      // Remove link tags (CSS imports, etc.)
      body.querySelectorAll('link').forEach((el) => el.remove());

      // Remove meta tags
      body.querySelectorAll('meta').forEach((el) => el.remove());

      // Remove form elements (usually not part of article content)
      body.querySelectorAll('form').forEach((el) => el.remove());

      // Remove common ad-related elements
      const adSelectors = [
        '[class*="ad-"]',
        '[class*="advertisement"]',
        '[id*="ad-"]',
        '[id*="advertisement"]',
        '.ad',
        '.ads',
        '.adsbygoogle',
        '[class*="banner"]',
        '[class*="sponsor"]',
      ];
      adSelectors.forEach((selector) => {
        body.querySelectorAll(selector).forEach((el) => el.remove());
      });

      // Remove empty elements (divs, spans, p tags with no content)
      const emptySelectors = ['div', 'span', 'p', 'section', 'article'];
      emptySelectors.forEach((tag) => {
        body.querySelectorAll(tag).forEach((el) => {
          const text = el.textContent?.trim() || '';
          const hasImages = el.querySelector('img') !== null;
          const hasVideos = el.querySelector('video') !== null;

          // Remove if empty and has no media content
          if (!text && !hasImages && !hasVideos) {
            el.remove();
          }
        });
      });

      // Remove HTML comments
      const removeComments = (node: Node) => {
        const childNodes = Array.from(node.childNodes);
        childNodes.forEach((child) => {
          if (child.nodeType === 8) {
            // Comment node
            child.remove();
          } else if (child.nodeType === 1) {
            // Element node
            removeComments(child);
          }
        });
      };
      removeComments(body);

      // Remove inline event handlers (onclick, onload, etc.)
      body.querySelectorAll('*').forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
          if (attr.name.startsWith('on')) {
            el.removeAttribute(attr.name);
          }
        });
      });

      // Remove data attributes that might contain tracking info
      body.querySelectorAll('*').forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
          if (
            attr.name.startsWith('data-') &&
            (attr.name.includes('track') ||
              attr.name.includes('analytics') ||
              attr.name.includes('pixel'))
          ) {
            el.removeAttribute(attr.name);
          }
        });
      });

      // Get cleaned HTML
      let cleanedHtml = body.innerHTML.trim();

      // Remove excessive whitespace and newlines
      cleanedHtml = cleanedHtml.replace(/\s+/g, ' ');
      cleanedHtml = cleanedHtml.replace(/>\s+</g, '><');

      return cleanedHtml;
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      this.logger.warn(`Error cleaning HTML content: ${errorMsg}`);
      // Fallback: basic regex-based cleaning
      return html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
        .trim();
    }
  }

  private generateId(text: string): string {
    return crypto.createHash('md5').update(text).digest('hex');
  }

  private isBreakingNews(title: string, keywords: string[] = []): boolean {
    if (!title) return false;
    const defaults = ['عاجل', 'هام', 'طاريء'];
    const finalKeywords = keywords.length > 0 ? keywords : defaults;
    return finalKeywords.some((kw) => title.includes(kw));
  }

  /**
   * Normalize a news title for duplicate detection.
   * Strips common Arabic news prefixes, diacritics, punctuation, and extra whitespace.
   */
  private normalizeTitle(title: string): string {
    if (!title) return '';
    let normalized = title.trim();
    // Remove common Arabic news prefixes
    const prefixes = [
      /^عاجل\s*[:\-–|]/i,
      /^هام\s*[:\-–|]/i,
      /^خبر\s*عاجل\s*[:\-–|]/i,
      /^أخبار\s*[:\-–|]/i,
      /^تقرير\s*[:\-–|]/i,
      /^بيان\s*[:\-–|]/i,
    ];
    for (const prefix of prefixes) {
      normalized = normalized.replace(prefix, '');
    }
    // Remove Arabic diacritics (tashkeel)
    normalized = normalized.replace(/[\u064B-\u065F\u0670]/g, '');
    // Remove extra punctuation and symbols
    normalized = normalized.replace(/["'""«»()[\]{}…]/g, '');
    // Normalize whitespace
    normalized = normalized.replace(/\s+/g, ' ').trim();
    return normalized;
  }

  private safeParseDate(dateStr: string): Date {
    if (!dateStr) return new Date();
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? new Date() : d;
    } catch {
      return new Date();
    }
  }

  private extractImage(item: NewsItemFromFeed): string | null {
    if (
      item.enclosure &&
      item.enclosure.url &&
      item.enclosure.type &&
      item.enclosure.type.startsWith('image')
    ) {
      return item.enclosure.url;
    }
    if (item.mediaContent) {
      for (const media of item.mediaContent) {
        if (
          media.$ &&
          media.$.url &&
          (media.$.type?.startsWith('image') || media.$.medium === 'image')
        ) {
          return media.$.url;
        }
      }
    }

    // JSDOM fallback for HTML content
    const htmlContent =
      item.contentEncoded || item.content || item.summary || '';
    if (htmlContent && /<img/i.test(htmlContent)) {
      try {
        const fragment = JSDOM.fragment(htmlContent);
        const img = fragment.querySelector('img');
        if (img && img.src) {
          return img.src;
        }
      } catch {
        // We already have errorMsg from the outer context if needed, but here we just log a generic warning or skip
        this.logger.warn('Error extracting image from HTML content');
      }
    }
    return null;
  }

  private removeNoiseElements(root: Element): void {
    const noiseSelectors = [
      'script',
      'style',
      'noscript',
      'iframe',
      'form',
      'nav',
      'header',
      'footer',
      'aside',
      '.sidebar',
      '.related',
      '.related-posts',
      '.related-news',
      '.comments',
      '#comments',
      '.share',
      '.social',
      '.social-share',
      '.tags',
      '.post-tags',
      '.breadcrumb',
      '.breadcrumbs',
      '.author-box',
      '.newsletter',
      '[class*="related"]',
      '[class*="comment"]',
      '[class*="share"]',
      '[class*="social"]',
      '[class*="sidebar"]',
      '[class*="widget"]',
      '[class*="ad-"]',
      '[class*="advertisement"]',
      '[id*="ad-"]',
      '.adsbygoogle',
    ];
    noiseSelectors.forEach((selector) => {
      try {
        root.querySelectorAll(selector).forEach((el) => el.remove());
      } catch {
        // ignore invalid selector
      }
    });
  }

  private extractArticleFromDoc(doc: Document, xpath?: string | null): string | null {
    // Strategy 1: Custom XPath (only if it looks like a valid XPath expression)
    if (xpath && (xpath.trim().startsWith('/') || xpath.trim().startsWith('('))) {
      try {
        const result = doc.evaluate(
          xpath.trim(),
          doc,
          null,
          doc.defaultView?.XPathResult?.FIRST_ORDERED_NODE_TYPE ?? 9,
          null,
        );
        const node = result.singleNodeValue as Element | null;
        if (node) {
          const clone = node.cloneNode(true) as Element;
          this.removeNoiseElements(clone);
          const cleaned = this.cleanHtmlContent(clone.innerHTML.trim());
          if (this.stripHtml(cleaned).trim().length >= 120) {
            return cleaned;
          }
        }
      } catch (e) {
        this.logger.warn(`Invalid or failed XPath "${xpath}": ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    // Strategy 2: Common Arabic / Yemeni news CMS & WordPress article containers
    const contentSelectors = [
      'article .entry-content',
      'article .post-content',
      'article .article-body',
      '.entry-content',
      '.post-content',
      '.post-body',
      '.article-content',
      '.article-body',
      '.article_body',
      '#article-body',
      '#article_body',
      '#news-body',
      '#news_body',
      '.news-content',
      '.news_content',
      '.news-details',
      '.news_details',
      '.news-body',
      '.news_body',
      '.news-text',
      '.news_text',
      '.story-body',
      '.story-content',
      '.details-content',
      '.details_content',
      '.subject-content',
      '.single-content',
      '.post-details',
      '.td-post-content',
      '.tdb-block-inner',
      '[itemprop="articleBody"]',
      'article',
      'main',
    ];

    let bestHtml: string | null = null;
    let bestLen = 0;

    for (const selector of contentSelectors) {
      try {
        const el = doc.querySelector(selector);
        if (!el) continue;
        const clone = el.cloneNode(true) as Element;
        this.removeNoiseElements(clone);
        const cleaned = this.cleanHtmlContent(clone.innerHTML.trim());
        const textLen = this.stripHtml(cleaned).trim().length;
        if (textLen >= 180 && textLen > bestLen) {
          bestHtml = cleaned;
          bestLen = textLen;
          // Stop early on specific article body selectors with substantial text
          if (selector !== 'article' && selector !== 'main' && textLen >= 300) {
            return bestHtml;
          }
        }
      } catch {
        // ignore selector errors
      }
    }

    if (bestHtml && bestLen >= 180) {
      return bestHtml;
    }

    // Strategy 3: Paragraph-density scoring fallback (Readability-style)
    if (doc.body) {
      const bodyClone = doc.body.cloneNode(true) as Element;
      this.removeNoiseElements(bodyClone);
      const candidates = Array.from(bodyClone.querySelectorAll('div, section, article, td'));
      let topEl: Element | null = null;
      let topScore = 0;

      for (const el of candidates) {
        const paragraphs = Array.from(el.querySelectorAll(':scope > p, :scope > div > p'));
        if (paragraphs.length === 0) continue;
        let score = 0;
        for (const p of paragraphs) {
          const t = (p.textContent || '').trim();
          if (t.length >= 35) {
            score += t.length;
          }
        }
        // Prefer more focused containers over huge page wrappers
        const linkTextLen = Array.from(el.querySelectorAll('a'))
          .map((a) => (a.textContent || '').trim().length)
          .reduce((a, b) => a + b, 0);
        if (score > 0 && linkTextLen / Math.max(score, 1) > 0.5) {
          continue;
        }
        if (score > topScore) {
          topScore = score;
          topEl = el;
        }
      }

      if (topEl && topScore >= 180) {
        const cleaned = this.cleanHtmlContent(topEl.innerHTML.trim());
        if (this.stripHtml(cleaned).trim().length >= 180) {
          return cleaned;
        }
      }
    }

    return bestHtml;
  }

  private async fetchFullArticle(
    url: string,
    xpath?: string | null,
    signal?: AbortSignal,
  ): Promise<{ content: string | null; ogImage: string | null }> {
    if (!url || !/^https?:\/\//i.test(url)) {
      return { content: null, ogImage: null };
    }
    try {
      const html = await this.fetchText(url, signal, 12000);
      const dom = new JSDOM(html, { url });
      const doc = dom.window.document;

      // Extract og:image / twitter:image as fallback cover image
      let ogImage: string | null = null;
      const ogMeta =
        doc.querySelector('meta[property="og:image"]') ||
        doc.querySelector('meta[name="twitter:image"]');
      const ogVal = ogMeta?.getAttribute('content')?.trim();
      if (ogVal && /^https?:\/\//i.test(ogVal)) {
        ogImage = ogVal;
      }

      const content = this.extractArticleFromDoc(doc, xpath);
      return { content, ogImage };
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') {
        if (signal?.aborted) throw e;
        this.logger.warn(`Timeout fetching full article from ${url}`);
      } else {
        this.logger.warn(
          `Error fetching full article from ${url}: ${e instanceof Error ? e.message : String(e)}`,
        );
      }
      return { content: null, ogImage: null };
    }
  }

  // --- Main Fetch Logic ---

  async fetchSource(
    source: NewsSource,
    breakingKeywords: string[] = [],
    signal?: AbortSignal,
  ) {
    const logLines: string[] = [];
    const addLog = (msg: string) => {
      const timestamp = new Date().toLocaleTimeString('ar-YE', { hour12: false });
      logLines.push(`[${timestamp}] ${msg}`);
      this.logger.log(`[${source.name}] ${msg}`);
    };

    try {
      addLog(`بدء جلب الأخبار للمصدر: "${source.name}"`);
      addLog(`رابط التغذية (URL): ${source.url}`);
      
      const xml = await this.fetchText(source.url, signal);
      addLog(`تم جلب مستند XML بنجاح. الحجم: ${xml.length} بايت`);

      const feed = await this.parser.parseString(xml);
      if (signal?.aborted) throw new Error('Aborted');

      const feedCount = feed.items?.length || 0;
      addLog(`تم تحليل التغذية بنجاح. عدد المقالات المتوفرة: ${feedCount}`);

      if (!feed.items || feed.items.length === 0) {
        addLog(`تنبيه: لم يتم العثور على أي مقالات في هذا التغذية!`);
        
        await this.prisma.newsSource.update({
          where: { id: source.id },
          data: {
            lastFetch: new Date(),
            fetchStatus: 'SUCCESS',
            errorCount: 0,
            lastFetchLog: logLines.join('\n'),
          },
        });
        return { success: true, count: 0 };
      }

      // Pre-compute normalized links for existing check
      const feedItemsWithLinks = feed.items.map((item) => {
        const title = item.title || 'بدون عنوان';
        let link = item.link || item.guid;

        if (!link) {
          const titleHash = this.generateId(title);
          link = `${source.url}#item-${titleHash}`;
        }

        if (link.startsWith('/')) {
          try {
            const baseUrl = new URL(source.url);
            link = `${baseUrl.origin}${link}`;
          } catch {
            link = source.url + link;
          }
        }
        return { item, title, link };
      });

      const urls = feedItemsWithLinks.map((i) => i.link);

      const existingItems = await this.prisma.newsItem.findMany({
        where: { url: { in: urls } },
        select: { url: true, id: true, sourceId: true },
      });
      const existingUrlMap = new Map(existingItems.map((i) => [i.url, i]));
      addLog(`عدد المقالات المتطابقة بالرابط (موجودة مسبقاً): ${existingItems.length}`);

      const feedTitles = feedItemsWithLinks
        .map((i) => i.title.trim())
        .filter(Boolean);

      const existingByTitle = await this.prisma.newsItem.findMany({
        where: { title: { in: feedTitles } },
        select: { title: true },
      });
      const existingTitleSet = new Set(
        existingByTitle.map((i) => this.normalizeTitle(i.title)),
      );

      const itemsToSave: Prisma.NewsItemUncheckedCreateInput[] = [];
      const itemsToUpdateSource: string[] = [];
      let duplicateTitleCount = 0;

      for (const { item, title, link } of feedItemsWithLinks) {
        if (signal?.aborted) throw new Error('Aborted');

        const existing = existingUrlMap.get(link);
        if (existing) {
          if (existing.sourceId !== source.id) {
            itemsToUpdateSource.push(existing.id);
          }
          continue;
        }

        const normalizedTitle = this.normalizeTitle(title);
        if (normalizedTitle && existingTitleSet.has(normalizedTitle)) {
          duplicateTitleCount++;
          continue;
        }
        if (normalizedTitle) {
          existingTitleSet.add(normalizedTitle);
        }

        let rssContent =
          item.contentEncoded || item.content || item.summary || '';

        let inlineImageUrl: string | null = null;
        const imgRegex = /<img[^>]+src=["']?([^"'\s>]+)["']?[^>]*\/?>/i;
        const imgMatch = rssContent.match(imgRegex);
        if (imgMatch) {
          inlineImageUrl = imgMatch[1] || null;
          rssContent = rssContent.replace(imgMatch[0], '').trim();
        }

        if (rssContent) {
          rssContent = this.cleanHtmlContent(rssContent);
        }

        const rssTextLen = this.stripHtml(rssContent).trim().length;
        let fullContent: string | null = null;
        let ogImage: string | null = null;

        // Always fetch full article from the source page unless RSS already provides a full-length article (>= 1500 chars)
        if (rssTextLen < 1500 || source.contentXPath) {
          try {
            const scraped = await this.fetchFullArticle(
              link,
              source.contentXPath,
              signal,
            );
            ogImage = scraped.ogImage;
            if (scraped.content) {
              const scrapedTextLen = this.stripHtml(scraped.content).trim().length;
              if (scrapedTextLen > rssTextLen) {
                fullContent = scraped.content;
                addLog(`[نص كامل]: تم جلب تفاصيل الخبر كاملة (${scrapedTextLen} حرف) لـ "${title.substring(0, 30)}..."`);
              }
            }
          } catch (e) {
            const errorMsg = e instanceof Error ? e.message : String(e);
            addLog(`[تنبيه جلب التفاصيل]: "${title.substring(0, 30)}..." - ${errorMsg}`);
          }
        }

        const content = fullContent || rssContent;
        const summary =
          item.contentSnippet ||
          this.stripHtml(content || rssContent).substring(0, 220);

        const imageUrl =
          this.extractImage(item) || inlineImageUrl || ogImage || source.logoUrl;

        itemsToSave.push({
          sourceId: source.id,
          title: title.trim(),
          summary: summary || title,
          content: content || summary || title,
          url: link,
          imageUrl,
          publishedAt: this.safeParseDate(
            (item.pubDate || item.isoDate) as string,
          ),
          isBreaking: this.isBreakingNews(title, breakingKeywords),
          viewCount: 0,
        });
      }

      if (duplicateTitleCount > 0) {
        addLog(`تم تخطي عدد ${duplicateTitleCount} مقال مكرر بالعنوان لتفادي تكرار الأخبار.`);
      }

      if (itemsToUpdateSource.length > 0) {
        addLog(`تحديث مصدر عدد ${itemsToUpdateSource.length} مقال موجود مسبقاً.`);
        await this.prisma.newsItem.updateMany({
          where: { id: { in: itemsToUpdateSource } },
          data: { sourceId: source.id },
        });
      }

      let count = 0;
      if (itemsToSave.length > 0) {
        addLog(`جاري حفظ عدد ${itemsToSave.length} خبر جديد في قاعدة البيانات...`);
        for (const item of itemsToSave) {
          try {
            await this.newsService.create(item);
            count++;
          } catch (e) {
            const errorMsg = e instanceof Error ? e.message : String(e);
            addLog(`[خطأ قاعدة البيانات]: فشل حفظ الخبر "${item.title.substring(0, 30)}...": ${errorMsg}`);
          }
        }
      }

      const totalProcessed = count + itemsToUpdateSource.length;
      addLog(`اكتمل جلب الأخبار بنجاح! إجمالي المقالات الجديدة المحفوظة: ${count}`);

      await this.prisma.newsSource.update({
        where: { id: source.id },
        data: {
          lastFetch: new Date(),
          fetchStatus: 'SUCCESS',
          errorCount: 0,
          lastFetchLog: logLines.join('\n'),
        },
      });

      return { success: true, count: totalProcessed };
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      const isAbort =
        e instanceof Error &&
        (e.name === 'AbortError' || e.message === 'Aborted');

      if (!isAbort) {
        addLog(`خطأ فادح أثناء جلب الأخبار: ${errorMsg}`);
        await this.prisma.newsSource.update({
          where: { id: source.id },
          data: {
            fetchStatus: 'ERROR',
            errorCount: { increment: 1 },
            lastFetchLog: logLines.join('\n'),
          },
        });
      }
      return { success: false, count: 0, error: errorMsg };
    }
  }

  async runFetcher() {
    const logId = crypto.randomUUID();
    const startTime = new Date();
    this.logger.log(
      `[${startTime.toISOString()}] Starting Background Fetch...`,
    );

    // Create Cron Log
    await this.prisma.cronLog.create({
      data: {
        id: logId,
        startTime,
        status: 'RUNNING',
        messages: 'Starting fetch...',
      },
    });

    const sources = await this.prisma.newsSource.findMany({
      where: { isActive: true },
    });

    // Get settings from DB
    const settings = await this.settingsService.getSettings();
    const breakingKeywords = settings.breakingKeywords as string[];

    let totalNew = 0;
    const sourceStats: Record<
      string,
      { count: number; success: boolean; error?: string }
    > = {};

    // Simple sequential or limited concurrency
    for (const source of sources) {
      const result = await this.fetchSource(source, breakingKeywords);
      sourceStats[source.name] = {
        count: result.count,
        success: result.success,
        error: result.error,
      };
      totalNew += result.count;
    }

    const endTime = new Date();
    await this.prisma.cronLog.update({
      where: { id: logId },
      data: {
        endTime,
        status: 'SUCCESS',
        messages: `Fetched ${totalNew} items.`,
        stats: JSON.stringify({ total: totalNew, sources: sourceStats }),
      },
    });
    this.logger.log(`Fetch complete. Total new: ${totalNew}`);
    return { total: totalNew, sources: sourceStats };
  }
}
