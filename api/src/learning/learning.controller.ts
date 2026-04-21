import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { LearningService } from './learning.service';

@Controller('learning')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  // ==================== PUBLIC ENDPOINTS ====================

  @Get('scholarships')
  async getScholarships(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('country') country?: string,
    @Query('degree') degree?: string,
    @Query('funding') funding?: string,
    @Query('lang') lang?: string,
  ) {
    return this.learningService.getScholarships({
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
      search,
      country,
      degree,
      funding,
      lang,
    });
  }

  @Get('scholarships/:id')
  async getScholarshipById(@Param('id') id: string) {
    return this.learningService.getScholarshipById(id);
  }

  // User submits a service request
  @Post('scholarships/:id/request')
  async createRequest(
    @Param('id') id: string,
    @Body() body: { userName: string; userPhone: string; userEmail?: string; message?: string },
  ) {
    return this.learningService.createRequest(id, body);
  }

  // ==================== ADMIN ENDPOINTS ====================

  @Post('scholarships/scrape')
  async scrapeScholarship(@Body('url') url: string) {
    try {
      if (!url) throw new BadRequestException('URL is required');
      return await this.learningService.createFromUrl(url);
    } catch (e) {
      throw new BadRequestException(e.message || 'Failed to scrape scholarship');
    }
  }

  @Patch('scholarships/:id')
  async updateScholarship(
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.learningService.update(id, body);
  }

  @Delete('scholarships/:id')
  async deleteScholarship(@Param('id') id: string) {
    return this.learningService.delete(id);
  }

  @Patch('scholarships/:id/status')
  async toggleStatus(
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
  ) {
    return this.learningService.toggleActive(id, body.isActive);
  }

  @Patch('scholarships/:id/feature')
  async toggleFeatured(
    @Param('id') id: string,
    @Body() body: { isFeatured: boolean },
  ) {
    return this.learningService.toggleFeatured(id, body.isFeatured);
  }

  // Admin: list all scholarships
  @Get('admin/scholarships')
  async getAdminList() {
    return this.learningService.getAdminList();
  }

  // Admin: stats
  @Get('admin/stats')
  async getStats() {
    return this.learningService.getStats();
  }

  // Admin: service requests
  @Get('admin/requests')
  async getRequests(@Query('status') status?: string) {
    return this.learningService.getRequests(status);
  }

  @Patch('admin/requests/:id')
  async updateRequestStatus(
    @Param('id') id: string,
    @Body() body: { status: string; adminNotes?: string },
  ) {
    return this.learningService.updateRequestStatus(id, body.status, body.adminNotes);
  }
}
