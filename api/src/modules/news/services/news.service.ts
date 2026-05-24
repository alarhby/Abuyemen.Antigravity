import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { NotificationsService } from '../../../notifications/notifications.service';

@Injectable()
export class NewsService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  async create(data: Prisma.NewsItemUncheckedCreateInput) {
    const newsItem = await this.prisma.newsItem.create({ data });

    // Automatically trigger a push notification if the news item is breaking news!
    if (newsItem.isBreaking) {
      try {
        console.log(`[Push Notification] Broadcasting breaking news: "${newsItem.title}"`);
        await this.notificationsService.broadcastPushNotification(
          'خبر عاجل 🚨',
          newsItem.title,
          { newsId: newsItem.id }
        );
      } catch (error) {
        console.error('Failed to trigger breaking news push notification:', error);
      }
    }

    return newsItem;
  }

  async findAll(
    page = 1,
    limit = 20,
    sourceId?: string,
    q?: string,
    sortBy: 'latest' | 'popular' | 'oldest' = 'latest',
    breaking?: boolean,
    timeRange?: string,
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
        isHidden: false,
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
      if (breaking) {
        where.isBreaking = true;
      }

      if (timeRange && timeRange !== 'all') {
        const now = new Date();
        let gte: Date | undefined;
        let lte: Date | undefined;

        if (timeRange === 'today') {
          gte = new Date();
          gte.setHours(0, 0, 0, 0);
        } else if (timeRange === 'yesterday') {
          gte = new Date();
          gte.setDate(gte.getDate() - 1);
          gte.setHours(0, 0, 0, 0);

          lte = new Date();
          lte.setHours(0, 0, 0, 0);
        } else if (timeRange === 'week') {
          gte = new Date();
          gte.setDate(gte.getDate() - 7);
          gte.setHours(0, 0, 0, 0);
        } else if (timeRange === 'month') {
          gte = new Date();
          gte.setMonth(gte.getMonth() - 1);
          gte.setHours(0, 0, 0, 0);
        }

        if (gte || lte) {
          where.publishedAt = {};
          if (gte) {
            where.publishedAt.gte = gte;
          }
          if (lte) {
            where.publishedAt.lte = lte;
          }
        }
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
          select: {
            id: true,
            title: true,
            summary: true,
            imageUrl: true,
            publishedAt: true,
            isBreaking: true,
            url: true,
            viewCount: true,
            sourceId: true,
            source: { select: { name: true, logoUrl: true } },
          },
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
            { isHidden: false },
          ],
        },
        orderBy: { createdAt: 'desc' },
        take: maxCount,
        select: {
          id: true,
          title: true,
          summary: true,
          imageUrl: true,
          publishedAt: true,
          isBreaking: true,
          url: true,
          viewCount: true,
          sourceId: true,
          source: { select: { name: true, logoUrl: true } },
        },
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

  async batchDelete(ids: string[]) {
    return this.prisma.newsItem.deleteMany({
      where: { id: { in: ids } },
    });
  }

  /**
   * Find duplicate news items by identical titles.
   * Groups items by title and returns groups with more than one item.
   */
  async findDuplicates() {
    // Find titles that appear more than once
    const duplicateTitles = await this.prisma.$queryRaw<
      { title: string; count: bigint }[]
    >`
      SELECT title, COUNT(*) as count
      FROM "NewsItem"
      GROUP BY title
      HAVING COUNT(*) > 1
      ORDER BY count DESC
      LIMIT 100
    `;

    if (duplicateTitles.length === 0) return [];

    const titles = duplicateTitles.map((d) => d.title);

    // Fetch all items for those titles
    const items = await this.prisma.newsItem.findMany({
      where: { title: { in: titles } },
      include: { source: { select: { name: true, logoUrl: true } } },
      orderBy: [{ title: 'asc' }, { publishedAt: 'desc' }],
    });

    // Group by title
    const groups: Record<
      string,
      { title: string; count: number; items: typeof items }
    > = {};
    for (const item of items) {
      if (!groups[item.title]) {
        groups[item.title] = { title: item.title, count: 0, items: [] };
      }
      groups[item.title].items.push(item);
      groups[item.title].count = groups[item.title].items.length;
    }

    return Object.values(groups).sort((a, b) => b.count - a.count);
  }
}
