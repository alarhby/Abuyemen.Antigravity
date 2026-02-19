import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
const Parser = require('rss-parser');

@Injectable()
export class ContentService {
  private readonly logger = new Logger(ContentService.name);
  private parser: any;

  constructor(private prisma: PrismaService) {
    this.parser = new Parser({
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    });
  }

  @Cron(CronExpression.EVERY_HOUR)
  async handleCron() {
    this.logger.debug('Running RSS sync task');
    await this.syncNews();
  }

  async syncNews() {
    const sources = await this.prisma.newsSource.findMany({
      where: { isActive: true },
    });

    for (const source of sources) {
      try {
        this.logger.log(`Fetching news from: ${source.name} (${source.url})`);
        const feed = await this.parser.parseURL(source.url);

        for (const item of feed.items) {
          const existing = await this.prisma.content.findFirst({
            where: {
              title: item.title,
              source: source.name,
            },
          });

          if (!existing) {
            await this.prisma.content.create({
              data: {
                type: 'NEWS',
                title: item.title || 'No Title',
                body: this.cleanBody(item.contentSnippet || item.content || ''),
                imageUrl: this.extractImageUrl(item),
                source: source.name,
                createdAt: item.pubDate ? new Date(item.pubDate) : new Date(),
              },
            });
            this.logger.log(`New article saved: ${item.title}`);
          }
        }
      } catch (error) {
        this.logger.error(
          `Error fetching from ${source.name}: ${error.message}`,
        );
      }
    }
  }

  private cleanBody(text: string): string {
    // Remove HTML tags for Snippet
    return text.replace(/<[^>]*>?/gm, '').substring(0, 500);
  }

  private extractImageUrl(item: any): string | null {
    if (item.enclosure && item.enclosure.url) {
      return item.enclosure.url;
    }
    if (item['media:content'] && item['media:content'].$) {
      return item['media:content'].$.url;
    }
    // Check for images in content if possible (regex)
    const imgMatch = (item.content || '').match(/<img[^>]+src="([^">]+)"/);
    if (imgMatch && imgMatch[1]) {
      return imgMatch[1];
    }
    return null;
  }

  async findAllNews() {
    return this.prisma.content.findMany({
      where: { type: 'NEWS' },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.content.findUnique({
      where: { id },
    });
  }
}
