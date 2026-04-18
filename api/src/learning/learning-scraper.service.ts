import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import * as cheerio from 'cheerio';

export interface ScrapedScholarship {
  titleEn: string;
  countryEn: string;
  fundingEn: string;
  nationalityEn: string;
  degreeEn: string;
  deadline: string;
  imageUrl: string;
  applyUrl: string;
  overviewEn: string;
  benefitsEn: string;
  eligibilityEn: string;
  documentsEn: string;
  howToApplyEn: string;
  faqEn: string;
}

@Injectable()
export class LearningScraperService {
  private readonly logger = new Logger(LearningScraperService.name);

  constructor(private readonly httpService: HttpService) {}

  async scrapeScholarship(url: string): Promise<ScrapedScholarship> {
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

      // Check if this is darrabeducation.com
      const isDarrab = url.includes('darrabeducation.com');

      let result: ScrapedScholarship;
      if (isDarrab) {
        result = this.scrapeDarrab($, url);
      } else {
        result = this.scrapeGeneric($, url);
      }

      this.logger.log(`Successfully scraped: ${result.titleEn}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to scrape ${url}:`, error.message);
      throw new Error(`Failed to scrape scholarship from URL: ${error.message}`);
    }
  }

  /**
   * Specialized scraper for darrabeducation.com
   * Page structure: Header info block (Country, Funding, Nationality, Degree, Deadline)
   * then sections: Overview, Benefits/Eligible Countries, Required Documents, How to Apply, FAQ
   */
  private scrapeDarrab($: cheerio.CheerioAPI, url: string): ScrapedScholarship {
    const bodyText = $('body').text();

    // Title (h1)
    const titleEn = $('h1').first().text().trim() || $('title').text().trim();

    // Extract header info block
    const countryEn = this.extractBetweenLabels(bodyText, 'Country:', ['Funding:', 'Nationality:', 'Degree:']);
    const fundingEn = this.extractBetweenLabels(bodyText, 'Funding:', ['Nationality:', 'Degree:', 'Deadline:']);
    const nationalityEn = this.extractBetweenLabels(bodyText, 'Nationality:', ['Degree:', 'Deadline:']);
    const degreeEn = this.extractBetweenLabels(bodyText, 'Degree:', ['Deadline:', 'Apply']);
    const deadline = this.extractBetweenLabels(bodyText, 'Deadline:', ['Apply', titleEn?.substring(0, 20)]);

    // Image
    const imageUrl = this.extractImage($, url);

    // Apply URL
    const applyUrl = this.extractApplyUrl($, url);

    // Extract all main content paragraphs
    const allParagraphs: string[] = [];
    $('p, li').each((_, el) => {
      const text = $(el).text().trim();
      if (text.length > 15 && !text.includes('Collapsible text is great') && !text.includes('Darrab Education')) {
        allParagraphs.push(text);
      }
    });

    const fullText = allParagraphs.join('\n');

    // Extract structured sections from content
    const overviewEn = this.extractSection(fullText, titleEn, [
      'Before you apply', 'The list of countries', 'General required',
      'Benefits', 'Eligibility', 'How to Apply', 'Required Document', 'FAQ',
    ]);

    const benefitsEn = this.extractSection(fullText, 'benefits', [
      'Eligibility', 'How to Apply', 'Required Document', 'FAQ',
      'Can I apply', 'Is work experience',
    ]) || this.extractSectionByKeywords(fullText, [
      'Full Tuition Fees', 'Return Air Travel', 'Establishment Allowance',
      'Living Expenses', 'Health Cover',
    ]);

    const eligibilityEn = this.extractSection(fullText, 'Before you apply', [
      'Required Document', 'How to Apply', 'Register on OASIS',
    ]) || this.extractSection(fullText, 'eligib', [
      'Required Document', 'How to Apply',
    ]);

    const documentsEn = this.extractSection(fullText, 'required document', [
      'How to Apply', 'Register on OASIS', 'Additional Opportunities',
    ]) || this.extractSectionByKeywords(fullText, [
      'application form', 'statement of purpose', 'CV', 'transcripts',
      'English language proficiency', 'Passport',
    ]);

    const howToApplyEn = this.extractSection(fullText, 'Register on OASIS', [
      'Additional Opportunities', 'FAQ', 'Can I apply',
    ]) || this.extractSection(fullText, 'How to Apply', [
      'FAQ', 'Can I apply',
    ]);

    const faqEn = this.extractFAQ(fullText);

    return {
      titleEn,
      countryEn,
      fundingEn,
      nationalityEn,
      degreeEn,
      deadline,
      imageUrl,
      applyUrl,
      overviewEn,
      benefitsEn,
      eligibilityEn,
      documentsEn,
      howToApplyEn,
      faqEn,
    };
  }

  /**
   * Generic scraper for any scholarship website
   */
  private scrapeGeneric($: cheerio.CheerioAPI, url: string): ScrapedScholarship {
    const bodyText = $('body').text();
    const titleEn = $('h1').first().text().trim() || $('meta[property="og:title"]').attr('content')?.trim() || $('title').text().trim();

    return {
      titleEn,
      countryEn: this.extractFieldGeneric(bodyText, ['country', 'location']),
      fundingEn: this.extractFieldGeneric(bodyText, ['funding', 'funded', 'scholarship type']),
      nationalityEn: this.extractFieldGeneric(bodyText, ['nationality', 'nationalities', 'eligible']),
      degreeEn: this.extractFieldGeneric(bodyText, ['degree', 'program', 'level']),
      deadline: this.extractFieldGeneric(bodyText, ['deadline', 'closing date']),
      imageUrl: this.extractImage($, url),
      applyUrl: this.extractApplyUrl($, url),
      overviewEn: this.extractDescription($),
      benefitsEn: '',
      eligibilityEn: '',
      documentsEn: '',
      howToApplyEn: '',
      faqEn: '',
    };
  }

  /**
   * Extract value between a label and the next known label
   */
  private extractBetweenLabels(text: string, startLabel: string, endLabels: string[]): string {
    const startIdx = text.indexOf(startLabel);
    if (startIdx === -1) return '';

    const afterLabel = text.substring(startIdx + startLabel.length);

    // Find nearest end label
    let endIdx = afterLabel.length;
    for (const endLabel of endLabels) {
      const idx = afterLabel.indexOf(endLabel);
      if (idx > 0 && idx < endIdx) {
        endIdx = idx;
      }
    }

    const value = afterLabel.substring(0, endIdx).trim();
    // Clean up and take only the first meaningful line
    const lines = value.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    return lines[0] || '';
  }

  /**
   * Extract a content section between two markers
   */
  private extractSection(text: string, startMarker: string, endMarkers: string[]): string {
    const lowerText = text.toLowerCase();
    const startIdx = lowerText.indexOf(startMarker.toLowerCase());
    if (startIdx === -1) return '';

    const afterStart = text.substring(startIdx);

    // Skip past the marker line
    const firstNewline = afterStart.indexOf('\n');
    const content = firstNewline > 0 ? afterStart.substring(firstNewline) : afterStart;

    // Find the nearest end marker
    const lowerContent = content.toLowerCase();
    let endIdx = content.length;
    for (const marker of endMarkers) {
      const idx = lowerContent.indexOf(marker.toLowerCase());
      if (idx > 0 && idx < endIdx) {
        endIdx = idx;
      }
    }

    const section = content.substring(0, endIdx).trim();
    // Clean up: remove very short or duplicate lines
    const lines = section.split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 5);

    // Remove duplicates (darrab repeats content)
    const seen = new Set<string>();
    const unique = lines.filter(l => {
      const key = l.substring(0, 50).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return unique.join('\n');
  }

  /**
   * Extract section by looking for specific keywords
   */
  private extractSectionByKeywords(text: string, keywords: string[]): string {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 10);
    const matching: string[] = [];
    const seen = new Set<string>();

    for (const line of lines) {
      if (keywords.some(k => line.toLowerCase().includes(k.toLowerCase()))) {
        const key = line.substring(0, 50).toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          matching.push(line);
        }
      }
    }

    return matching.join('\n');
  }

  /**
   * Extract FAQ section (Q&A format)
   */
  private extractFAQ(text: string): string {
    const faqPatterns = [
      /Can I apply[^?]*\?.*/gi,
      /Is work experience[^?]*\?.*/gi,
      /Are family members[^?]*\?.*/gi,
      /Can I choose[^?]*\?.*/gi,
      /What happens after[^?]*\?.*/gi,
    ];

    const faqs: string[] = [];
    const seen = new Set<string>();

    for (const pattern of faqPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        for (const match of matches) {
          const cleaned = match.trim();
          const key = cleaned.substring(0, 40).toLowerCase();
          if (!seen.has(key) && cleaned.length > 20) {
            seen.add(key);
            faqs.push(cleaned);
          }
        }
      }
    }

    return faqs.join('\n\n');
  }

  private extractImage($: cheerio.CheerioAPI, baseUrl: string): string {
    // Try og:image first
    const ogImage = $('meta[property="og:image"]').attr('content')?.trim();
    if (ogImage) return this.resolveUrl(ogImage, baseUrl);

    // Try images in wix-image (darrabeducation uses Wix)
    let wixImage = '';
    $('img, wix-image').each((_, el) => {
      const src = $(el).attr('src') || $(el).attr('data-src') || '';
      if (src && src.includes('wix') && !wixImage) {
        wixImage = src;
      }
    });
    if (wixImage) return this.resolveUrl(wixImage, baseUrl);

    // Try first meaningful image in content
    const contentImg = $('article img, .content img, main img, section img')
      .filter((_, el) => {
        const src = $(el).attr('src') || '';
        return src.length > 10 && !src.includes('icon') && !src.includes('logo');
      })
      .first()
      .attr('src');
    if (contentImg) return this.resolveUrl(contentImg, baseUrl);

    return '';
  }

  private extractApplyUrl($: cheerio.CheerioAPI, baseUrl: string): string {
    let applyUrl = '';
    $('a').each((_, el) => {
      const text = $(el).text().toLowerCase().trim();
      const href = $(el).attr('href');
      if (href && (text === 'apply' || text.includes('apply now') || text.includes('apply through'))) {
        if (!href.includes('darrabeducation')) {
          applyUrl = this.resolveUrl(href, baseUrl);
          return false;
        }
      }
    });
    // Fallback: any external "apply" link
    if (!applyUrl) {
      $('a').each((_, el) => {
        const href = $(el).attr('href') || '';
        const text = $(el).text().toLowerCase().trim();
        if (text.includes('apply') && href.startsWith('http') && !href.includes('darrabeducation')) {
          applyUrl = href;
          return false;
        }
      });
    }
    return applyUrl || baseUrl;
  }

  private extractDescription($: cheerio.CheerioAPI): string {
    const contentSelectors = ['article', '.entry-content', '.post-content', '.content', 'main'];
    let bodyText = '';
    for (const selector of contentSelectors) {
      const el = $(selector);
      if (el.length) {
        bodyText = el.find('p').map((_, p) => $(p).text().trim()).get()
          .filter(t => t.length > 30).join('\n\n');
        if (bodyText) break;
      }
    }
    if (!bodyText) {
      bodyText = $('p').map((_, p) => $(p).text().trim()).get()
        .filter(t => t.length > 30).slice(0, 10).join('\n\n');
    }
    return bodyText || $('meta[property="og:description"]').attr('content')?.trim() || '';
  }

  private extractFieldGeneric(text: string, keywords: string[]): string {
    for (const keyword of keywords) {
      const regex = new RegExp(`${keyword}\\s*[:：]\\s*([^\\n]+)`, 'gi');
      const match = regex.exec(text);
      if (match && match[1]) {
        const value = match[1].trim();
        if (value.length > 0 && value.length < 200) return value;
      }
    }
    return '';
  }

  private resolveUrl(url: string, baseUrl: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('//')) return 'https:' + url;
    try {
      const base = new URL(baseUrl);
      if (url.startsWith('/')) return `${base.protocol}//${base.host}${url}`;
      return `${base.protocol}//${base.host}/${url}`;
    } catch {
      return url;
    }
  }

  async translateText(text: string, targetLang: string = 'ar'): Promise<string> {
    if (!text || text.trim().length === 0) return '';

    try {
      const { translate } = await import('google-translate-api-x');
      const maxChunkSize = 4000;

      if (text.length <= maxChunkSize) {
        const result = await translate(text, { to: targetLang });
        return (result as any).text;
      }

      // Split by paragraphs and translate in chunks
      const paragraphs = text.split('\n');
      const translatedParts: string[] = [];
      let currentChunk = '';

      for (const para of paragraphs) {
        if ((currentChunk + '\n' + para).length > maxChunkSize) {
          if (currentChunk) {
            const result = await translate(currentChunk, { to: targetLang });
            translatedParts.push((result as any).text);
          }
          currentChunk = para;
        } else {
          currentChunk += (currentChunk ? '\n' : '') + para;
        }
      }

      if (currentChunk) {
        const result = await translate(currentChunk, { to: targetLang });
        translatedParts.push((result as any).text);
      }

      return translatedParts.join('\n');
    } catch (error) {
      this.logger.warn(`Translation failed: ${error.message}`);
      return '';
    }
  }
}
