import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import * as cheerio from 'cheerio';
import { GoogleGenerativeAI } from '@google/generative-ai';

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
    this.logger.log(`Scraping scholarship via Gemini from: ${url}`);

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

      // Extract raw data from HTML to feed into Gemini
      const titleEn = $('h1').first().text().trim() || $('title').text().trim();
      const imageUrl = this.extractImage($, url);
      const applyUrl = this.extractApplyUrl($, url);

      // Extract all visible text nodes in order to give context to Gemini
      const textNodes: string[] = [];
      $('*').contents().each((_, el) => {
        if (el.type === 'text') {
          const text = $(el).text().trim();
          if (text && text.length > 2) {
            const parentTag = $(el).parent().get(0)?.tagName?.toLowerCase();
            if (parentTag !== 'script' && parentTag !== 'style') {
              textNodes.push(text.replace(/[\n\r]+/g, ' '));
            }
          }
        }
      });
      
      const rawTextContent = textNodes.join('\n');
      
      // Cut off text that is too long to save tokens (first 20000 chars is usually enough for scholarships)
      const sanitizedText = rawTextContent.substring(0, 20000);

      // Use Gemini if configured, otherwise (or on failure) use smart Cheerio structured parser
      let structuredData: ScrapedScholarship;
      if (process.env.GEMINI_API_KEY) {
        try {
          structuredData = await this.parseWithGemini(url, titleEn, sanitizedText);
        } catch (geminiErr: any) {
          this.logger.warn(
            `Gemini parsing failed (${geminiErr.message}); falling back to Cheerio structured parser`,
          );
          structuredData = this.parseWithCheerio($, url, titleEn, sanitizedText);
        }
      } else {
        this.logger.log('GEMINI_API_KEY not set — using built-in Cheerio structured parser');
        structuredData = this.parseWithCheerio($, url, titleEn, sanitizedText);
      }

      const result: ScrapedScholarship = {
        ...structuredData,
        titleEn: structuredData.titleEn || titleEn || 'Scholarship Opportunity',
        imageUrl: structuredData.imageUrl || imageUrl,
        applyUrl: structuredData.applyUrl || applyUrl || url,
      };

      this.logger.log(`Successfully scraped scholarship: ${result.titleEn}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to scrape ${url}:`, error.message);
      throw new Error(`Failed to scrape scholarship from URL: ${error.message}`);
    }
  }

  private parseWithCheerio(
    $: cheerio.CheerioAPI,
    url: string,
    fallbackTitle: string,
    rawText: string,
  ): ScrapedScholarship {
    const cleanText = (s: string) => s.replace(/\s+/g, ' ').trim();

    const ogTitle = $('meta[property="og:title"]').attr('content')?.trim() || '';
    const ogDesc =
      $('meta[property="og:description"]').attr('content')?.trim() ||
      $('meta[name="description"]').attr('content')?.trim() ||
      '';

    const titleEn = cleanText(fallbackTitle || ogTitle || $('title').text() || '');

    // Collect sections by heading (h2 / h3)
    const sections: Array<{ heading: string; body: string }> = [];
    $('h2, h3').each((_, headingEl) => {
      const headingText = cleanText($(headingEl).text());
      if (!headingText || headingText.length < 3) return;
      const lowerH = headingText.toLowerCase();
      if (
        lowerH.includes('similar opportunities') ||
        lowerH.includes('not ready to apply') ||
        lowerH.includes('send it to a friend') ||
        lowerH.includes('get new opportunities') ||
        lowerH.includes('explore') ||
        lowerH.includes('legal')
      ) {
        return;
      }

      const parts: string[] = [];
      let sibling = $(headingEl).next();
      let steps = 0;
      while (sibling.length && steps < 12) {
        const tag = sibling.get(0)?.tagName?.toLowerCase();
        if (tag === 'h1' || tag === 'h2') break;
        if (tag === 'ul' || tag === 'ol') {
          sibling.find('li').each((__, li) => {
            const t = cleanText($(li).text());
            if (t) parts.push(`• ${t}`);
          });
        } else {
          const t = cleanText(sibling.text());
          if (t && t.length > 3) parts.push(t);
        }
        sibling = sibling.next();
        steps++;
      }

      // If heading was inside a wrapper div, also check parent's next sibling
      if (parts.length === 0) {
        const parentNext = $(headingEl).parent().next();
        if (parentNext.length) {
          const lis: string[] = [];
          parentNext.find('li').each((__, li) => {
            const t = cleanText($(li).text());
            if (t) lis.push(`• ${t}`);
          });
          if (lis.length > 0) {
            parts.push(...lis);
          } else {
            const t = cleanText(parentNext.text());
            if (t && t.length > 10 && t.length < 3000) parts.push(t);
          }
        }
      }

      if (parts.length > 0) {
        sections.push({ heading: headingText, body: parts.join('\n') });
      }
    });

    const pickSection = (keywords: string[]) => {
      const matched = sections.filter((s) =>
        keywords.some((kw) => s.heading.toLowerCase().includes(kw)),
      );
      return matched.map((m) => m.body).join('\n\n').trim();
    };

    const overviewEn =
      pickSection(['what this opportunity offers', 'overview', 'about', 'summary', 'description', 'introduction']) ||
      ogDesc ||
      rawText.split('\n').filter((l) => l.length > 40).slice(0, 5).join('\n');

    const benefitsEn = pickSection(['funding', 'benefit', 'financial', 'coverage', 'award', 'value', 'stipend']);
    const eligibilityEn = pickSection(['who can apply', 'eligib', 'requirement', 'criteria', 'qualif']);
    const documentsEn = pickSection(['document', 'paper', 'checklist', 'required files']);
    const howToApplyEn = pickSection(['how to apply', 'application process', 'apply', 'steps']);
    const faqEn = pickSection(['faq', 'frequently asked', 'questions']);

    // Extract deadline
    const combinedMeta = `${ogDesc}\n${rawText.substring(0, 4000)}`;
    let deadline = '';
    const deadlineMatch =
      combinedMeta.match(/(?:apply by|deadline|closing date|closes on|due date)[:\s\-]*([A-Za-z0-9,\s]{4,35}?(?:202\d|203\d))/i) ||
      combinedMeta.match(/(\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+20\d\d)/i) ||
      combinedMeta.match(/((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+20\d\d)/i);
    if (deadlineMatch) {
      deadline = cleanText(deadlineMatch[1]);
    }

    // Extract funding type
    let fundingEn = 'Scholarship';
    if (/fully\s*funded|full\s*funding|100%\s*tuition|full\s*scholarship/i.test(combinedMeta)) {
      fundingEn = 'Fully Funded';
    } else if (/partial|tuition\s*fee|tuition\s*reduction|lowers or removes/i.test(combinedMeta)) {
      fundingEn = 'Partial Funding';
    }

    // Extract degree levels
    const degrees: string[] = [];
    if (/\bbachelor|undergraduate/i.test(combinedMeta)) degrees.push('Bachelor');
    if (/\bmaster|postgraduate|graduate/i.test(combinedMeta)) degrees.push('Master');
    if (/\bphd|doctoral|doctorate/i.test(combinedMeta)) degrees.push('PhD');
    const degreeEn = degrees.length > 0 ? degrees.join(', ') : 'All Degrees';

    // Extract country
    const knownCountries = [
      'France', 'Germany', 'United Kingdom', 'UK', 'United States', 'USA', 'Canada',
      'Australia', 'Netherlands', 'Sweden', 'Switzerland', 'Italy', 'Spain', 'Turkey',
      'Japan', 'South Korea', 'China', 'Malaysia', 'Saudi Arabia', 'UAE', 'Qatar',
      'Hungary', 'Denmark', 'Norway', 'Finland', 'Belgium', 'Austria', 'Taiwan',
      'Singapore', 'New Zealand', 'Ireland', 'Poland', 'Czech Republic', 'Russia',
    ];
    let countryEn = 'International';
    for (const c of knownCountries) {
      if (new RegExp(`\\b${c}\\b`, 'i').test(combinedMeta)) {
        countryEn = c;
        break;
      }
    }

    // Extract nationality
    let nationalityEn = 'International Students';
    if (/outside the eu|non-eu/i.test(combinedMeta)) {
      nationalityEn = 'Non-EU International Students';
    } else if (/all nationalities|open to all/i.test(combinedMeta)) {
      nationalityEn = 'All Nationalities';
    }

    return {
      titleEn,
      countryEn,
      fundingEn,
      nationalityEn,
      degreeEn,
      deadline,
      imageUrl: this.extractImage($, url),
      applyUrl: this.extractApplyUrl($, url),
      overviewEn,
      benefitsEn,
      eligibilityEn,
      documentsEn,
      howToApplyEn,
      faqEn,
    };
  }

  private async parseWithGemini(url: string, fallbackTitle: string, rawText: string): Promise<ScrapedScholarship> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing in the environment variables.');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
    You are a professional scholarship data extraction engine.
    You will be given the raw text extracted from a scholarship website.
    Your job is to read the text and accurately extract the key information into a perfect JSON object mappings.
    The output must ONLY be the JSON object with the exact keys provided below, no markdown, no other text.
    
    Here are the JSON keys to extract and their instructions:
    {
      "titleEn": "The full title of the scholarship. If not found, use this fallback: ${fallbackTitle}",
      "countryEn": "The country where the scholarship is located (e.g., 'China', 'USA').",
      "fundingEn": "The type of funding (e.g., 'Fully Funded', 'Partial', 'Self-funded').",
      "nationalityEn": "Eligible nationalities (e.g., 'All', 'Developing Countries', 'International Students').",
      "degreeEn": "The degree level (e.g., 'Bachelor', 'Master', 'PhD', 'All').",
      "deadline": "The deadline date for the application.",
      "imageUrl": "Leave empty string if you can't confidently find an image URL.",
      "applyUrl": "Leave empty string if you can't confidently find an apply URL.",
      "overviewEn": "A comprehensive paragraph summarizing what the scholarship is, the host university, and details. Write at least 4-5 sentences extracting the best context.",
      "benefitsEn": "Focus strictly on what the scholarship pays for (e.g., Tuition, Stipend, Flights). Format as clearly as possible.",
      "eligibilityEn": "Focus strictly on who can apply, GPA requirements, age limits, English proficiency, etc.",
      "documentsEn": "Focus strictly on Required Documents (e.g., Passport, Transcripts, CV).",
      "howToApplyEn": "Focus strictly on the application process instructions like 'Register on OASIS', etc.",
      "faqEn": "Any Frequently Asked Questions. If none exist, leave blank."
    }

    CRITICAL RULES:
    1. Do not use generic filler words. Copy the actual text from the site where applicable for the content sections.
    2. If a field is not found, leave it as an empty string "".
    3. The JSON must be valid, parseable JSON with no trailing commas.
    4. Provide NO text before or after the JSON.

    Raw Website Text:
    ---
    ${rawText}
    ---
    `;

    try {
      const result = await model.generateContent(prompt);
      const outputText = result.response.text().trim();
      
      let jsonStr = outputText;
      if (jsonStr.startsWith('```json')) {
        jsonStr = jsonStr.replace(/^```json/, '').replace(/```$/, '');
      } else if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```/, '').replace(/```$/, '');
      }

      const parsed = JSON.parse(jsonStr.trim()) as ScrapedScholarship;
      return parsed;
    } catch (error) {
      this.logger.error('Gemini parsing failed:', error);
      throw new Error(`Failed to parse with Gemini: ${error.message}`);
    }
  }

  private extractImage($: cheerio.CheerioAPI, baseUrl: string): string {
    const ogImage = $('meta[property="og:image"]').attr('content')?.trim();
    if (ogImage) return this.resolveUrl(ogImage, baseUrl);

    const firstImg = $('img').first().attr('src') || $('img').first().attr('data-src');
    if (firstImg) return this.resolveUrl(firstImg, baseUrl);
    
    return '';
  }

  private extractApplyUrl($: cheerio.CheerioAPI, baseUrl: string): string {
    let applyUrl = '';
    $('a').each((_, el) => {
      const text = $(el).text().toLowerCase().trim();
      const href = $(el).attr('href');
      if (href && text.includes('apply') && !href.includes('darrabeducation')) {
        applyUrl = this.resolveUrl(href, baseUrl);
        return false;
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
