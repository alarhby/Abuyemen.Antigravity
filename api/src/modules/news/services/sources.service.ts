import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class SourcesService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.NewsSourceCreateInput) {
    return this.prisma.newsSource.create({ data });
  }

  async findAll() {
    try {
      return await this.prisma.newsSource.findMany({
        include: {
          _count: {
            select: { items: true },
          },
        },
      });
    } catch (error) {
      console.error('Error in findAll sources service:', error);
      return [];
    }
  }

  async findActive() {
    return this.prisma.newsSource.findMany({
      where: { isActive: true },
    });
  }

  async findOne(id: string) {
    return this.prisma.newsSource.findUnique({
      where: { id },
    });
  }

  async update(id: string, data: Prisma.NewsSourceUpdateInput) {
    return this.prisma.newsSource.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.newsSource.delete({
      where: { id },
    });
  }

  async clearNews(sourceId: string) {
    return this.prisma.newsItem.deleteMany({
      where: { sourceId },
    });
  }

  async clearAllNews() {
    return this.prisma.newsItem.deleteMany();
  }
}
