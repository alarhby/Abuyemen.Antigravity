import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePostDto, UpdatePostDto } from './dto/post.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  private transformPost(post: any) {
    if (!post) return null;
    return {
      id: post.id,
      category: post.category,
      title: post.title,
      content: post.content,
      thumbnail_url: post.thumbnailUrl,
      internal_slug: post.internalSlug,
      event_date: post.eventDate,
      is_featured: post.isFeatured,
      created_at: post.createdAt,
      updated_at: post.updatedAt,
    };
  }

  private async managePromotion(post: any) {
    if (post.isFeatured) {
      const link = `post:${post.internalSlug}`;

      const existingPromotion = await this.prisma.promotion.findFirst({
        where: { link },
      });

      const promotionData = {
        title: post.title,
        imageUrl: post.thumbnailUrl || '',
        description: post.content
          ? post.content.replace(/[#*_`]/g, '').substring(0, 150)
          : '',
        isActive: true,
      };

      if (existingPromotion) {
        await this.prisma.promotion.update({
          where: { id: existingPromotion.id },
          data: promotionData,
        });
      } else {
        await this.prisma.promotion.create({
          data: {
            ...promotionData,
            link: link,
            order: 0,
          },
        });
      }
    }
  }

  async create(createPostDto: CreatePostDto) {
    let {
      thumbnail_url,
      internal_slug,
      event_date,
      is_featured,
      title,
      ...rest
    } = createPostDto;

    if (!internal_slug) {
      // Auto-generate slug (ASCII only to avoid encoding issues)
      let slugBase = title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // Remove non-ASCII (Arabic etc)
        .replace(/\s+/g, '-')
        .substring(0, 40)
        .replace(/^-+|-+$/g, '');

      // Fallback if title is purely non-ASCII
      if (slugBase.length < 2) {
        slugBase = 'post';
      }

      internal_slug = `${slugBase}-${Date.now().toString().slice(-6)}`;
    }

    const post = await this.prisma.post.create({
      data: {
        ...rest,
        title,
        thumbnailUrl: thumbnail_url,
        internalSlug: internal_slug,
        eventDate: event_date ? new Date(event_date) : null,
        isFeatured: is_featured,
      },
    });

    await this.managePromotion(post);

    return this.transformPost(post);
  }

  async findAll(category?: string, featured?: string | boolean, q?: string) {
    const where: any = {};

    if (category && category !== 'الكل') {
      where.category = category;
    }

    if (featured !== undefined) {
      if (typeof featured === 'string') {
        where.isFeatured = featured === 'true';
      } else {
        where.isFeatured = featured;
      }
    }

    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { content: { contains: q, mode: 'insensitive' } },
      ];
    }

    const posts = await this.prisma.post.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return posts.map((post) => this.transformPost(post));
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    return this.transformPost(post);
  }

  async findBySlug(slug: string) {
    const post = await this.prisma.post.findUnique({
      where: { internalSlug: slug },
    });

    if (!post) {
      throw new NotFoundException(`Post with slug ${slug} not found`);
    }

    return this.transformPost(post);
  }

  async update(id: string, updatePostDto: UpdatePostDto) {
    const { thumbnail_url, internal_slug, event_date, is_featured, ...rest } =
      updatePostDto;

    const data: any = { ...rest };

    if (thumbnail_url !== undefined) data.thumbnailUrl = thumbnail_url;
    if (internal_slug !== undefined) data.internalSlug = internal_slug;
    if (event_date !== undefined)
      data.eventDate = event_date ? new Date(event_date) : null;
    if (is_featured !== undefined) data.isFeatured = is_featured;

    // Remove undefined values
    Object.keys(data).forEach(
      (key) => data[key] === undefined && delete data[key],
    );

    try {
      const post = await this.prisma.post.update({
        where: { id },
        data,
      });

      await this.managePromotion(post);

      return this.transformPost(post);
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Post with ID ${id} not found`);
      }
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.post.delete({
        where: { id },
      });
      return { message: 'Post deleted successfully' };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Post with ID ${id} not found`);
      }
      throw error;
    }
  }
}
