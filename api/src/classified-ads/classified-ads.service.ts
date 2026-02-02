import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AdStatus, ReportStatus, Prisma } from '@prisma/client';

@Injectable()
export class ClassifiedAdsService {
  constructor(private prisma: PrismaService) {}

  // ==================== CATEGORIES ====================

  async getCategories(includeInactive = false) {
    const where = includeInactive ? {} : { isActive: true };
    return this.prisma.adCategory.findMany({
      where,
      include: {
        _count: {
          select: { ads: { where: { status: AdStatus.ACTIVE } } }
        }
      },
      orderBy: { order: 'asc' }
    });
  }

  async getCategoryById(id: string) {
    const category = await this.prisma.adCategory.findUnique({
      where: { id },
      include: {
        children: true,
        _count: {
          select: { ads: { where: { status: AdStatus.ACTIVE } } }
        }
      }
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async createCategory(data: {
    nameAr: string;
    nameEn: string;
    icon?: string;
    color?: string;
    order?: number;
    parentId?: string;
  }) {
    return this.prisma.adCategory.create({ data });
  }

  async updateCategory(id: string, data: Partial<{
    nameAr: string;
    nameEn: string;
    icon: string;
    color: string;
    order: number;
    isActive: boolean;
    parentId: string;
  }>) {
    return this.prisma.adCategory.update({
      where: { id },
      data
    });
  }

  async deleteCategory(id: string) {
    // Check if category has ads
    const adsCount = await this.prisma.classifiedAd.count({
      where: { categoryId: id }
    });
    if (adsCount > 0) {
      throw new BadRequestException('Cannot delete category with existing ads');
    }
    return this.prisma.adCategory.delete({ where: { id } });
  }

  // ==================== ADS ====================

  async getAds(filters: {
    categoryId?: string;
    city?: string;
    status?: AdStatus;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    userId?: string;
    isFeatured?: boolean;
    page?: number;
    limit?: number;
  }) {
    const { page = 1, limit = 20, ...filterData } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.ClassifiedAdWhereInput = {};

    if (filterData.categoryId) {
      where.categoryId = filterData.categoryId;
    }
    if (filterData.city) {
      where.city = { contains: filterData.city, mode: 'insensitive' };
    }
    if (filterData.status) {
      where.status = filterData.status;
    } else {
      // By default, only show active ads
      where.status = AdStatus.ACTIVE;
    }
    if (filterData.userId) {
      where.userId = filterData.userId;
    }
    if (filterData.isFeatured !== undefined) {
      where.isFeatured = filterData.isFeatured;
    }
    if (filterData.minPrice !== undefined || filterData.maxPrice !== undefined) {
      where.price = {};
      if (filterData.minPrice !== undefined) {
        where.price.gte = filterData.minPrice;
      }
      if (filterData.maxPrice !== undefined) {
        where.price.lte = filterData.maxPrice;
      }
    }
    if (filterData.search) {
      where.OR = [
        { title: { contains: filterData.search, mode: 'insensitive' } },
        { description: { contains: filterData.search, mode: 'insensitive' } }
      ];
    }

    const [ads, total] = await Promise.all([
      this.prisma.classifiedAd.findMany({
        where,
        include: {
          category: {
            select: { id: true, nameAr: true, nameEn: true, icon: true }
          },
          user: {
            select: { id: true, name: true, phone: true }
          },
          images: {
            orderBy: { order: 'asc' },
            take: 1
          },
          _count: {
            select: { favorites: true }
          }
        },
        orderBy: [
          { isFeatured: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: limit
      }),
      this.prisma.classifiedAd.count({ where })
    ]);

    return {
      ads,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getAdById(id: string, incrementView = false) {
    if (incrementView) {
      await this.prisma.classifiedAd.update({
        where: { id },
        data: { viewCount: { increment: 1 } }
      });
    }

    const ad = await this.prisma.classifiedAd.findUnique({
      where: { id },
      include: {
        category: true,
        user: {
          select: { id: true, name: true, phone: true, createdAt: true }
        },
        images: {
          orderBy: { order: 'asc' }
        },
        _count: {
          select: { favorites: true }
        }
      }
    });

    if (!ad) throw new NotFoundException('Ad not found');
    return ad;
  }

  async createAd(userId: string, data: {
    categoryId: string;
    title: string;
    description: string;
    price?: number;
    currency?: string;
    isNegotiable?: boolean;
    city: string;
    district?: string;
    contactPhone?: string;
    contactWhatsApp?: string;
    showPhone?: boolean;
    showWhatsApp?: boolean;
    images?: string[];
  }) {
    // Verify category exists
    const category = await this.prisma.adCategory.findUnique({
      where: { id: data.categoryId }
    });
    if (!category) throw new NotFoundException('Category not found');

    // Ensure user exists (upsert for testing purposes)
    await this.prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        email: `user_${userId.slice(0, 8)}_${Date.now()}@temp.com`,
        password: 'temp_password',
        name: 'مستخدم جديد',
        phone: data.contactPhone || null,
      }
    });

    const ad = await this.prisma.classifiedAd.create({
      data: {
        userId,
        categoryId: data.categoryId,
        title: data.title,
        description: data.description,
        price: data.price,
        currency: data.currency || 'SAR',
        isNegotiable: data.isNegotiable ?? false,
        city: data.city,
        district: data.district,
        contactPhone: data.contactPhone,
        contactWhatsApp: data.contactWhatsApp,
        showPhone: data.showPhone ?? true,
        showWhatsApp: data.showWhatsApp ?? true,
        status: AdStatus.ACTIVE,
        images: {
          create: data.images?.map((url, index) => ({
            url,
            order: index
          })) || []
        }
      },
      include: {
        category: true,
        images: true
      }
    });

    return ad;
  }

  async updateAd(adId: string, userId: string, data: Partial<{
    title: string;
    description: string;
    price: number;
    isNegotiable: boolean;
    city: string;
    district: string;
    contactPhone: string;
    contactWhatsApp: string;
    showPhone: boolean;
    showWhatsApp: boolean;
    images: string[];
  }>, isAdmin = false) {
    const ad = await this.prisma.classifiedAd.findUnique({
      where: { id: adId }
    });

    if (!ad) throw new NotFoundException('Ad not found');
    if (!isAdmin && ad.userId !== userId) {
      throw new BadRequestException('You can only edit your own ads');
    }

    const updateData: Prisma.ClassifiedAdUpdateInput = {
      title: data.title,
      description: data.description,
      price: data.price,
      isNegotiable: data.isNegotiable,
      city: data.city,
      district: data.district,
      contactPhone: data.contactPhone,
      contactWhatsApp: data.contactWhatsApp,
      showPhone: data.showPhone,
      showWhatsApp: data.showWhatsApp,
    };

    // Handle images update
    if (data.images) {
      // Delete old images
      await this.prisma.adImage.deleteMany({
        where: { adId }
      });
      // Create new images
      updateData.images = {
        create: data.images.map((url, index) => ({
          url,
          order: index
        }))
      };
    }

    return this.prisma.classifiedAd.update({
      where: { id: adId },
      data: updateData,
      include: {
        category: true,
        images: true
      }
    });
  }

  async deleteAd(adId: string, userId: string, isAdmin = false) {
    const ad = await this.prisma.classifiedAd.findUnique({
      where: { id: adId }
    });

    if (!ad) throw new NotFoundException('Ad not found');
    if (!isAdmin && ad.userId !== userId) {
      throw new BadRequestException('You can only delete your own ads');
    }

    return this.prisma.classifiedAd.delete({
      where: { id: adId }
    });
  }

  async markAsSold(adId: string, userId: string) {
    const ad = await this.prisma.classifiedAd.findUnique({
      where: { id: adId }
    });

    if (!ad) throw new NotFoundException('Ad not found');
    if (ad.userId !== userId) {
      throw new BadRequestException('You can only mark your own ads as sold');
    }

    return this.prisma.classifiedAd.update({
      where: { id: adId },
      data: { status: AdStatus.SOLD }
    });
  }

  // ==================== ADMIN METHODS ====================

  async moderateAd(adId: string, action: 'approve' | 'reject' | 'hide') {
    const statusMap = {
      approve: AdStatus.ACTIVE,
      reject: AdStatus.REJECTED,
      hide: AdStatus.HIDDEN
    };

    return this.prisma.classifiedAd.update({
      where: { id: adId },
      data: { status: statusMap[action] }
    });
  }

  async featureAd(adId: string, isFeatured: boolean) {
    return this.prisma.classifiedAd.update({
      where: { id: adId },
      data: { isFeatured }
    });
  }

  async promoteAd(adId: string, days: number) {
    const promotionExpiry = new Date();
    promotionExpiry.setDate(promotionExpiry.getDate() + days);

    return this.prisma.classifiedAd.update({
      where: { id: adId },
      data: {
        isPromoted: true,
        promotionExpiry
      }
    });
  }

  async getStats() {
    const [
      totalAds,
      pendingAds,
      activeAds,
      soldAds,
      totalViews,
      totalCategories
    ] = await Promise.all([
      this.prisma.classifiedAd.count(),
      this.prisma.classifiedAd.count({ where: { status: AdStatus.PENDING } }),
      this.prisma.classifiedAd.count({ where: { status: AdStatus.ACTIVE } }),
      this.prisma.classifiedAd.count({ where: { status: AdStatus.SOLD } }),
      this.prisma.classifiedAd.aggregate({ _sum: { viewCount: true } }),
      this.prisma.adCategory.count()
    ]);

    return {
      totalAds,
      pendingAds,
      activeAds,
      soldAds,
      totalViews: totalViews._sum.viewCount || 0,
      totalCategories
    };
  }

  // ==================== FAVORITES ====================

  async addToFavorites(adId: string, userId: string) {
    // Verify ad exists and is active
    const ad = await this.prisma.classifiedAd.findFirst({
      where: { id: adId, status: AdStatus.ACTIVE }
    });
    if (!ad) throw new NotFoundException('Ad not found or not active');

    return this.prisma.adFavorite.create({
      data: { adId, userId },
      include: { ad: true }
    }).catch(() => {
      // Already favorited
      return null;
    });
  }

  async removeFromFavorites(adId: string, userId: string) {
    return this.prisma.adFavorite.deleteMany({
      where: { adId, userId }
    });
  }

  async getUserFavorites(userId: string) {
    return this.prisma.adFavorite.findMany({
      where: { userId },
      include: {
        ad: {
          include: {
            category: {
              select: { id: true, nameAr: true, nameEn: true }
            },
            images: {
              orderBy: { order: 'asc' },
              take: 1
            },
            _count: {
              select: { favorites: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async checkIsFavorite(adId: string, userId: string) {
    const favorite = await this.prisma.adFavorite.findUnique({
      where: { adId_userId: { adId, userId } }
    });
    return !!favorite;
  }

  // ==================== REPORTS ====================

  async reportAd(adId: string, reporterId: string, data: {
    reason: string;
    details?: string;
  }) {
    // Verify ad exists
    const ad = await this.prisma.classifiedAd.findUnique({
      where: { id: adId }
    });
    if (!ad) throw new NotFoundException('Ad not found');

    // Can't report your own ad
    if (ad.userId === reporterId) {
      throw new BadRequestException('Cannot report your own ad');
    }

    return this.prisma.adReport.create({
      data: {
        adId,
        reporterId,
        reason: data.reason,
        details: data.details,
        status: ReportStatus.PENDING
      }
    });
  }

  async getReports(status?: ReportStatus) {
    const where = status ? { status } : {};
    return this.prisma.adReport.findMany({
      where,
      include: {
        ad: {
          include: {
            user: { select: { id: true, name: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async resolveReport(reportId: string, resolvedBy: string, action: 'dismiss' | 'remove_ad') {
    const report = await this.prisma.adReport.findUnique({
      where: { id: reportId }
    });
    if (!report) throw new NotFoundException('Report not found');

    if (action === 'remove_ad') {
      await this.prisma.classifiedAd.update({
        where: { id: report.adId },
        data: { status: AdStatus.HIDDEN }
      });
    }

    return this.prisma.adReport.update({
      where: { id: reportId },
      data: {
        status: action === 'dismiss' ? ReportStatus.DISMISSED : ReportStatus.RESOLVED,
        resolvedAt: new Date(),
        resolvedBy
      }
    });
  }

  // ==================== SEED DATA ====================

  async seedCategories() {
    const categories = [
      { nameAr: 'عقارات', nameEn: 'Real Estate', icon: 'home', color: '#3B82F6', order: 1 },
      { nameAr: 'سيارات', nameEn: 'Vehicles', icon: 'car', color: '#EF4444', order: 2 },
      { nameAr: 'إلكترونيات', nameEn: 'Electronics', icon: 'laptop', color: '#10B981', order: 3 },
      { nameAr: 'أثاث', nameEn: 'Furniture', icon: 'sofa', color: '#F59E0B', order: 4 },
      { nameAr: 'ملابس', nameEn: 'Clothing', icon: 'tshirt', color: '#8B5CF6', order: 5 },
      { nameAr: 'وظائف', nameEn: 'Jobs', icon: 'briefcase', color: '#06B6D4', order: 6 },
      { nameAr: 'خدمات', nameEn: 'Services', icon: 'tools', color: '#EC4899', order: 7 },
      { nameAr: 'حيوانات', nameEn: 'Pets', icon: 'paw', color: '#84CC16', order: 8 },
      { nameAr: 'أطعمة', nameEn: 'Food', icon: 'utensils', color: '#F97316', order: 9 },
      { nameAr: 'أخرى', nameEn: 'Others', icon: 'box', color: '#6B7280', order: 10 },
    ];

    for (const cat of categories) {
      await this.prisma.adCategory.upsert({
        where: { id: cat.nameEn.toLowerCase().replace(' ', '-') },
        update: cat,
        create: { id: cat.nameEn.toLowerCase().replace(' ', '-'), ...cat }
      });
    }

    return { message: 'Categories seeded successfully' };
  }
}
