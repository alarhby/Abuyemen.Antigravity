import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class NewsService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.NewsItemUncheckedCreateInput) {
    return this.prisma.newsItem.create({ data });
  }

  async findAll(
    page = 1,
    limit = 20,
    sourceId?: string,
    q?: string,
    sortBy: 'latest' | 'popular' | 'oldest' = 'latest',
  ) {
    try {
      const skip = (page - 1) * limit;

      // Get active source IDs
      const activeSources = await this.prisma.newsSource.findMany({
        where: { isActive: true },
        select: { id: true },
      });
      const activeSourceIds = activeSources.map((s) => s.id);

      // Return empty if no active sources
      if (activeSourceIds.length === 0) {
        return { items: [], total: 0, page, limit, totalPages: 0 };
      }

      const where: Prisma.NewsItemWhereInput = {
        sourceId: { in: activeSourceIds },
      };

      if (sourceId) {
        where.sourceId = sourceId;
      }
      if (q) {
        where.OR = [
          { title: { contains: q, mode: 'insensitive' } },
          { summary: { contains: q, mode: 'insensitive' } },
        ];
      }

      // Build orderBy clause
      let orderBy: Prisma.NewsItemOrderByWithRelationInput = {
        publishedAt: 'desc',
      };
      if (sortBy === 'popular') {
        orderBy = { viewCount: 'desc' };
      } else if (sortBy === 'oldest') {
        orderBy = { publishedAt: 'asc' };
      }

      const [items, total] = await Promise.all([
        this.prisma.newsItem.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          include: { source: { select: { name: true, logoUrl: true } } },
        }),
        this.prisma.newsItem.count({ where }),
      ]);

      return {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      console.error('Error in findAll news service:', error);
      return { items: [], total: 0, page, limit, totalPages: 0 };
    }
  }

  async findOne(id: string) {
    return this.prisma.newsItem.findUnique({
      where: { id },
      include: { source: true },
    });
  }

  async findByUrl(url: string) {
    return this.prisma.newsItem.findUnique({
      where: { url },
    });
  }

  async update(id: string, data: Prisma.NewsItemUpdateInput) {
    return this.prisma.newsItem.update({
      where: { id },
      data,
    });
  }

  async getBreakingNews() {
    try {
      // Get settings
      const settings = await this.prisma.newsSettings.findUnique({
        where: { id: 'main' },
      });

      if (!settings) {
        return [];
      }

      const breakingKeywords = JSON.parse(
        settings.breakingKeywords,
      ) as string[];
      const timeWindowMinutes = settings.breakingTimeWindow;
      const maxCount = settings.maxBreakingNews;

      // Calculate the time threshold
      const timeThreshold = new Date();
      timeThreshold.setMinutes(timeThreshold.getMinutes() - timeWindowMinutes);

      // Get active source IDs
      const activeSources = await this.prisma.newsSource.findMany({
        where: { isActive: true },
        select: { id: true },
      });
      const activeSourceIds = activeSources.map((s) => s.id);

      // Return empty if no active sources
      if (activeSourceIds.length === 0) {
        return [];
      }

      // Build OR conditions for keywords
      const keywordConditions = breakingKeywords.map((keyword) => ({
        title: { contains: keyword, mode: 'insensitive' as Prisma.QueryMode },
      }));

      // Return empty if no keywords
      if (keywordConditions.length === 0) {
        return [];
      }

      // Fetch breaking news
      const breakingNews = await this.prisma.newsItem.findMany({
        where: {
          AND: [
            { createdAt: { gte: timeThreshold } },
            { OR: keywordConditions },
            { sourceId: { in: activeSourceIds } },
          ],
        },
        orderBy: { createdAt: 'desc' },
        take: maxCount,
        include: { source: { select: { name: true, logoUrl: true } } },
      });

      return breakingNews;
    } catch (error) {
      console.error('Error fetching breaking news:', error);
      return [];
    }
  }

  async remove(id: string) {
    return this.prisma.newsItem.delete({
      where: { id },
    });
  }
}
