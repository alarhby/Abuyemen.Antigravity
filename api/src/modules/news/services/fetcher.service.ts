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

  private async fetchText(url: string, signal?: AbortSignal): Promise<string> {
    const response = await fetch(url, {
      signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'ar,en-US;q=0.7,en;q=0.3',
      },
    });

    if (!response.ok) throw new Error(`Fetch failed: ${response.status}`);

    const buffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || '';

    // Check for charset in headers
    let charset = 'utf-8';
    const charsetMatch = contentType.match(/charset=([^;]+)/i);
    if (charsetMatch) {
      charset = charsetMatch[1].trim().toLowerCase();
    }

    // Special case for known legacy sites
    if (url.includes('marebpress.net')) {
      charset = 'windows-1256';
    }

    try {
      const decoder = new TextDecoder(charset);
      return decoder.decode(buffer);
    } catch {
      // Fallback to utf-8 if the charset is invalid
      return new TextDecoder('utf-8').decode(buffer);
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

  private async fetchFullContent(
    url: string,
    xpath: string,
    signal?: AbortSignal,
  ): Promise<string | null> {
    if (!xpath) return null;
    try {
      const html = await this.fetchText(url, signal);
      const dom = new JSDOM(html);
      const doc = dom.window.document;

      const result = doc.evaluate(
        xpath,
        doc,
        null,
        dom.window.XPathResult.FIRST_ORDERED_NODE_TYPE,
        null,
      );
      const node = result.singleNodeValue as Element;

      if (node) {
        this.logger.log(`Successfully extracted content via XPath for ${url}`);
        const rawContent = node.innerHTML.trim();
        // Clean the content before returning
        return this.cleanHtmlContent(rawContent);
      } else {
        this.logger.warn(`No node found for XPath "${xpath}" on ${url}`);
      }
      return null;
    } catch (e) {
      if (e instanceof Error && e.name !== 'AbortError') {
        this.logger.error(
          `Error fetching full content from ${url}: ${e.message}`,
        );
      } else if (!(e instanceof Error)) {
        this.logger.error(
          `Error fetching full content from ${url}: ${String(e)}`,
        );
      } else {
        throw e;
      }
      return null;
    }
  }

  // --- Main Fetch Logic ---

  async fetchSource(
    source: NewsSource,
    breakingKeywords: string[] = [],
    signal?: AbortSignal,
  ) {
    try {
      this.logger.log(`Fetching ${source.name}...`);
      const xml = await this.fetchText(source.url, signal);
      const feed = await this.parser.parseString(xml);

      if (signal?.aborted) throw new Error('Aborted');

      this.logger.log(
        `Found ${feed.items?.length || 0} items in feed for ${source.name}`,
      );

      if (!feed.items || feed.items.length === 0) {
        this.logger.warn(
          `No items found for ${source.name}. XML length: ${xml.length}`,
        );
        return { success: true, count: 0 };
      }
      // Pre-compute normalized links for existing check
      const feedItemsWithLinks = feed.items.map((item) => {
        const title = item.title || 'No Title';
        let link = item.link || item.guid;

        // Fallback for missing link: generate a source-specific unique URL from title hash
        if (!link) {
          const titleHash = this.generateId(title);
          link = `${source.url}#item-${titleHash}`;
        }

        // Normalize relative URLs
        if (link.startsWith('/')) {
          try {
            const baseUrl = new URL(source.url);
            link = `${baseUrl.origin}${link}`;
          } catch {
            // fallback if source.url is invalid (unlikely)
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

      // Build a set of normalized titles from existing items for duplicate detection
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
          // If it exists but with a different sourceId, mark it for update
          if (existing.sourceId !== source.id) {
            itemsToUpdateSource.push(existing.id);
          }
          continue;
        }

        // Check for duplicate title across all sources
        const normalizedTitle = this.normalizeTitle(title);
        if (normalizedTitle && existingTitleSet.has(normalizedTitle)) {
          duplicateTitleCount++;
          continue;
        }
        // Add to set so we don't save duplicates within the same batch
        if (normalizedTitle) {
          existingTitleSet.add(normalizedTitle);
        }

        let rssContent =
          item.contentEncoded || item.content || item.summary || '';

        // Extract image from inline HTML content (e.g. Mareb Press embeds <img> in <description>)
        let inlineImageUrl: string | null = null;
        const imgRegex = /<img[^>]+src=["']?([^"'\s>]+)["']?[^>]*\/?>/i;
        const imgMatch = rssContent.match(imgRegex);
        if (imgMatch) {
          inlineImageUrl = imgMatch[1] || null;
          // Remove the image tag from content to avoid duplication
          rssContent = rssContent.replace(imgMatch[0], '').trim();
        }

        // Clean RSS content to remove scripts, styles, and other unwanted elements
        if (rssContent) {
          rssContent = this.cleanHtmlContent(rssContent);
        }

        let fullContent: string | null = null;
        if (source.contentXPath) {
          try {
            fullContent = await this.fetchFullContent(
              link,
              source.contentXPath,
              signal,
            );
          } catch (e) {
            const errorMsg = e instanceof Error ? e.message : String(e);
            this.logger.warn(
              `Failed to fetch full content for ${link}: ${errorMsg}`,
            );
          }
        }

        const content = fullContent || rssContent;
        const summary =
          item.contentSnippet || this.stripHtml(rssContent).substring(0, 200);

        // Priority: extractImage (enclosure/media) > inline image from description > source logo
        const imageUrl =
          this.extractImage(item) || inlineImageUrl || source.logoUrl;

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

      // Log duplicate titles skipped
      if (duplicateTitleCount > 0) {
        this.logger.log(
          `Skipped ${duplicateTitleCount} duplicate title(s) for ${source.name}`,
        );
      }

      // Update source IDs for existing items if they changed
      if (itemsToUpdateSource.length > 0) {
        this.logger.log(
          `Refactoring ${itemsToUpdateSource.length} items to new sourceId for ${source.name}`,
        );
        await this.prisma.newsItem.updateMany({
          where: { id: { in: itemsToUpdateSource } },
          data: { sourceId: source.id },
        });
      }

      // Save new items
      let count = 0;
      if (itemsToSave.length > 0) {
        this.logger.log(
          `Attempting to save ${itemsToSave.length} new items for ${source.name}`,
        );
        for (const item of itemsToSave) {
          try {
            await this.newsService.create(item);
            count++;
          } catch (e) {
            const errorMsg = e instanceof Error ? e.message : String(e);
            this.logger.error(
              `Failed to save item "${item.title}" from ${source.name}: ${errorMsg}`,
            );
          }
        }
      }

      // Total count including updated ones?
      // Let's return the count of NEWLY created plus updated if we want to show progress
      const totalProcessed = count + itemsToUpdateSource.length;

      await this.prisma.newsSource.update({
        where: { id: source.id },
        data: {
          lastFetch: new Date(),
          fetchStatus: 'SUCCESS',
          errorCount: 0,
        },
      });

      return { success: true, count: totalProcessed };
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      const isAbort =
        e instanceof Error &&
        (e.name === 'AbortError' || e.message === 'Aborted');

      if (!isAbort) {
        this.logger.error(`Error fetching ${source.name}: ${errorMsg}`);
        await this.prisma.newsSource.update({
          where: { id: source.id },
          data: {
            fetchStatus: 'ERROR',
            errorCount: { increment: 1 },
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
