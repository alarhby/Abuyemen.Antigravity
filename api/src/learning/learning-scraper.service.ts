import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import * as cheerio from 'cheerio';

@Injectable()
export class LearningScraperService {
  private readonly logger = new Logger(LearningScraperService.name);

  constructor(private readonly httpService: HttpService) {}

  async scrapeScholarship(url: string): Promise<{
    titleEn: string;
    descriptionEn: string;
    countryEn: string;
    fundingEn: string;
    nationalityEn: string;
    degreeEn: string;
    deadline: string;
    imageUrl: string;
    applyUrl: string;
  }> {
    this.logger.log(`Scraping scholarship from: ${url}`);

    try {
      const response = await this.httpService.axiosRef.get(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        timeout: 15000,
      });

      const html = response.data;
      const $ = cheerio.load(html);

      // Extract scholarship information
      const result = {
        titleEn: this.extractTitle($, url),
        descriptionEn: this.extractDescription($),
        countryEn: this.extractField($, ['country', 'location']),
        fundingEn: this.extractField($, ['funding', 'funded', 'scholarship type']),
        nationalityEn: this.extractField($, ['nationality', 'nationalities', 'eligible', 'eligibility']),
        degreeEn: this.extractField($, ['degree', 'program', 'level']),
        deadline: this.extractField($, ['deadline', 'closing date', 'due date']),
        imageUrl: this.extractImage($, url),
        applyUrl: this.extractApplyUrl($, url),
      };

      this.logger.log(`Successfully scraped: ${result.titleEn}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to scrape ${url}:`, error.message);
      throw new Error(`Failed to scrape scholarship from URL: ${error.message}`);
    }
  }

  private extractTitle($: cheerio.CheerioAPI, url: string): string {
    // Try h1 first
    const h1 = $('h1').first().text().trim();
    if (h1) return h1;

    // Try og:title
    const ogTitle = $('meta[property="og:title"]').attr('content')?.trim();
    if (ogTitle) return ogTitle;

    // Try page title
    const pageTitle = $('title').text().trim();
    if (pageTitle) return pageTitle;

    // Fallback: derive from URL
    const slug = url.split('/').pop() || 'scholarship';
    return slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  private extractDescription($: cheerio.CheerioAPI): string {
    // Try og:description first
    const ogDesc = $('meta[property="og:description"]').attr('content')?.trim();

    // Collect all paragraph text from main content area
    const contentSelectors = [
      'article',
      '.entry-content',
      '.post-content',
      '.content',
      '.scholarship-content',
      'main',
      '[role="main"]',
    ];

    let bodyText = '';
    for (const selector of contentSelectors) {
      const el = $(selector);
      if (el.length) {
        bodyText = el
          .find('p')
          .map((_, p) => $(p).text().trim())
          .get()
          .filter((t) => t.length > 30)
          .join('\n\n');
        if (bodyText) break;
      }
    }

    // Fallback: all paragraphs
    if (!bodyText) {
      bodyText = $('p')
        .map((_, p) => $(p).text().trim())
        .get()
        .filter((t) => t.length > 30)
        .slice(0, 10)
        .join('\n\n');
    }

    return bodyText || ogDesc || '';
  }

  private extractField($: cheerio.CheerioAPI, keywords: string[]): string {
    // Search for keyword-value pairs in text
    const allText = $('body').text();

    for (const keyword of keywords) {
      // Pattern: "Keyword: Value" or "Keyword\nValue"
      const regex = new RegExp(
        `${keyword}\\s*[:：]\\s*([^\\n]+)`,
        'gi',
      );
      const match = regex.exec(allText);
      if (match && match[1]) {
        const value = match[1].trim();
        if (value.length > 0 && value.length < 500) {
          return value;
        }
      }
    }

    // Also look in structured data (schema.org, meta tags, etc.)
    const metaContent = $(`meta[name*="${keywords[0]}" i], meta[property*="${keywords[0]}" i]`)
      .attr('content')
      ?.trim();
    if (metaContent) return metaContent;

    return '';
  }

  private extractImage($: cheerio.CheerioAPI, baseUrl: string): string {
    // Try og:image
    const ogImage = $('meta[property="og:image"]').attr('content')?.trim();
    if (ogImage) return this.resolveUrl(ogImage, baseUrl);

    // Try first meaningful image in content
    const contentImg = $('article img, .content img, main img')
      .first()
      .attr('src');
    if (contentImg) return this.resolveUrl(contentImg, baseUrl);

    // Try any large image
    const anyImg = $('img[width], img[height]')
      .filter((_, el) => {
        const w = parseInt($(el).attr('width') || '0');
        const h = parseInt($(el).attr('height') || '0');
        return w > 200 || h > 200;
      })
      .first()
      .attr('src');
    if (anyImg) return this.resolveUrl(anyImg, baseUrl);

    return '';
  }

  private extractApplyUrl($: cheerio.CheerioAPI, baseUrl: string): string {
    // Look for "Apply" links
    const applyKeywords = ['apply', 'application', 'register', 'sign up', 'enroll'];
    let applyUrl = '';

    $('a').each((_, el) => {
      const text = $(el).text().toLowerCase().trim();
      const href = $(el).attr('href');
      if (href && applyKeywords.some((k) => text.includes(k))) {
        applyUrl = this.resolveUrl(href, baseUrl);
        return false; // break
      }
    });

    return applyUrl || baseUrl;
  }

  private resolveUrl(url: string, baseUrl: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('//')) return 'https:' + url;

    try {
      const base = new URL(baseUrl);
      if (url.startsWith('/')) {
        return `${base.protocol}//${base.host}${url}`;
      }
      return `${base.protocol}//${base.host}/${url}`;
    } catch {
      return url;
    }
  }

  async translateText(text: string, targetLang: string = 'ar'): Promise<string> {
    if (!text || text.trim().length === 0) return '';

    try {
      // Dynamic import for ESM module
      const { translate } = await import('google-translate-api-x');

      // Translate in chunks if text is too long
      const maxChunkSize = 4000;
      if (text.length <= maxChunkSize) {
        const result = await translate(text, { to: targetLang });
        return (result as any).text;
      }

      // Split by paragraphs and translate in chunks
      const paragraphs = text.split('\n\n');
      const translatedParts: string[] = [];
      let currentChunk = '';

      for (const para of paragraphs) {
        if ((currentChunk + '\n\n' + para).length > maxChunkSize) {
          if (currentChunk) {
            const result = await translate(currentChunk, { to: targetLang });
            translatedParts.push((result as any).text);
          }
          currentChunk = para;
        } else {
          currentChunk += (currentChunk ? '\n\n' : '') + para;
        }
      }

      if (currentChunk) {
        const result = await translate(currentChunk, { to: targetLang });
        translatedParts.push((result as any).text);
      }

      return translatedParts.join('\n\n');
    } catch (error) {
      this.logger.warn(`Translation failed: ${error.message}`);
      return ''; // Return empty, admin can manually translate
    }
  }
}
