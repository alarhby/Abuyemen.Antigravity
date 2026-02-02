import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpException,
  HttpStatus
} from '@nestjs/common';
import { ClassifiedAdsService } from './classified-ads.service';
import { AdStatus, ReportStatus } from '@prisma/client';

// Simple auth guard - in production, use proper JWT guard
function extractUserId(req: any): string {
  // For now, get userId from header or query
  return req.headers['x-user-id'] || req.query.userId;
}

@Controller('classified-ads')
export class ClassifiedAdsController {
  constructor(private readonly adsService: ClassifiedAdsService) {}

  // ==================== PUBLIC ENDPOINTS ====================

  @Get('categories')
  async getCategories(@Query('includeInactive') includeInactive?: string) {
    return this.adsService.getCategories(includeInactive === 'true');
  }

  @Get('categories/:id')
  async getCategoryById(@Param('id') id: string) {
    return this.adsService.getCategoryById(id);
  }

  @Get()
  async getAds(
    @Query('categoryId') categoryId?: string,
    @Query('city') city?: string,
    @Query('status') status?: AdStatus,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('search') search?: string,
    @Query('isFeatured') isFeatured?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adsService.getAds({
      categoryId,
      city,
      status: status || AdStatus.ACTIVE,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      search,
      isFeatured: isFeatured === 'true' ? true : undefined,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  @Get(':id')
  async getAdById(@Param('id') id: string, @Query('incrementView') incrementView?: string) {
    return this.adsService.getAdById(id, incrementView === 'true');
  }

  // ==================== USER ENDPOINTS ====================

  @Post()
  async createAd(@Request() req, @Body() body: {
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
    const userId = extractUserId(req);
    if (!userId) {
      throw new HttpException('User ID required', HttpStatus.UNAUTHORIZED);
    }
    return this.adsService.createAd(userId, body);
  }

  @Put(':id')
  async updateAd(
    @Request() req,
    @Param('id') id: string,
    @Body() body: Partial<{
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
    }>
  ) {
    const userId = extractUserId(req);
    if (!userId) {
      throw new HttpException('User ID required', HttpStatus.UNAUTHORIZED);
    }
    return this.adsService.updateAd(id, userId, body);
  }

  @Delete(':id')
  async deleteAd(@Request() req, @Param('id') id: string) {
    const userId = extractUserId(req);
    if (!userId) {
      throw new HttpException('User ID required', HttpStatus.UNAUTHORIZED);
    }
    return this.adsService.deleteAd(id, userId);
  }

  @Patch(':id/sold')
  async markAsSold(@Request() req, @Param('id') id: string) {
    const userId = extractUserId(req);
    if (!userId) {
      throw new HttpException('User ID required', HttpStatus.UNAUTHORIZED);
    }
    return this.adsService.markAsSold(id, userId);
  }

  @Get('user/my-ads')
  async getMyAds(
    @Request() req,
    @Query('status') status?: AdStatus,
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    const userId = extractUserId(req);
    if (!userId) {
      throw new HttpException('User ID required', HttpStatus.UNAUTHORIZED);
    }
    return this.adsService.getAds({
      userId,
      status: status || undefined,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  // ==================== FAVORITES ====================

  @Post(':id/favorite')
  async addToFavorites(@Request() req, @Param('id') adId: string) {
    const userId = extractUserId(req);
    if (!userId) {
      throw new HttpException('User ID required', HttpStatus.UNAUTHORIZED);
    }
    return this.adsService.addToFavorites(adId, userId);
  }

  @Delete(':id/favorite')
  async removeFromFavorites(@Request() req, @Param('id') adId: string) {
    const userId = extractUserId(req);
    if (!userId) {
      throw new HttpException('User ID required', HttpStatus.UNAUTHORIZED);
    }
    return this.adsService.removeFromFavorites(adId, userId);
  }

  @Get('user/favorites')
  async getUserFavorites(@Request() req) {
    const userId = extractUserId(req);
    if (!userId) {
      throw new HttpException('User ID required', HttpStatus.UNAUTHORIZED);
    }
    return this.adsService.getUserFavorites(userId);
  }

  @Get(':id/is-favorite')
  async checkIsFavorite(@Request() req, @Param('id') adId: string) {
    const userId = extractUserId(req);
    if (!userId) {
      return { isFavorite: false };
    }
    const isFavorite = await this.adsService.checkIsFavorite(adId, userId);
    return { isFavorite };
  }

  // ==================== REPORTS ====================

  @Post(':id/report')
  async reportAd(
    @Request() req,
    @Param('id') adId: string,
    @Body() body: { reason: string; details?: string }
  ) {
    const userId = extractUserId(req);
    if (!userId) {
      throw new HttpException('User ID required', HttpStatus.UNAUTHORIZED);
    }
    return this.adsService.reportAd(adId, userId, body);
  }

  // ==================== ADMIN ENDPOINTS ====================

  @Post('admin/seed-categories')
  async seedCategories() {
    return this.adsService.seedCategories();
  }

  @Get('admin/stats')
  async getStats() {
    return this.adsService.getStats();
  }

  @Get('admin/all')
  async getAllAdsForAdmin(
    @Query('status') status?: AdStatus,
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    return this.adsService.getAds({
      status: status || undefined,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50,
    });
  }

  @Patch('admin/:id/moderate')
  async moderateAd(
    @Param('id') id: string,
    @Body('action') action: 'approve' | 'reject' | 'hide'
  ) {
    return this.adsService.moderateAd(id, action);
  }

  @Patch('admin/:id/feature')
  async featureAd(
    @Param('id') id: string,
    @Body('isFeatured') isFeatured: boolean
  ) {
    return this.adsService.featureAd(id, isFeatured);
  }

  @Patch('admin/:id/promote')
  async promoteAd(
    @Param('id') id: string,
    @Body('days') days: number
  ) {
    return this.adsService.promoteAd(id, days);
  }

  @Post('admin/categories')
  async createCategory(@Body() body: {
    nameAr: string;
    nameEn: string;
    icon?: string;
    color?: string;
    order?: number;
    parentId?: string;
  }) {
    return this.adsService.createCategory(body);
  }

  @Put('admin/categories/:id')
  async updateCategory(
    @Param('id') id: string,
    @Body() body: Partial<{
      nameAr: string;
      nameEn: string;
      icon: string;
      color: string;
      order: number;
      isActive: boolean;
      parentId: string;
    }>
  ) {
    return this.adsService.updateCategory(id, body);
  }

  @Delete('admin/categories/:id')
  async deleteCategory(@Param('id') id: string) {
    return this.adsService.deleteCategory(id);
  }

  // ==================== ADMIN REPORTS ====================

  @Get('admin/reports')
  async getReports(@Query('status') status?: ReportStatus) {
    return this.adsService.getReports(status);
  }

  @Patch('admin/reports/:id/resolve')
  async resolveReport(
    @Request() req,
    @Param('id') reportId: string,
    @Body('action') action: 'dismiss' | 'remove_ad'
  ) {
    const adminId = extractUserId(req) || 'admin';
    return this.adsService.resolveReport(reportId, adminId, action);
  }
}
