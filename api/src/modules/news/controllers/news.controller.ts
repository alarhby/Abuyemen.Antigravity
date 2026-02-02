import { Controller, Get, Param, Query } from '@nestjs/common';
import { NewsService } from '../services/news.service';

@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get()
  async findAll(
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Query('sourceId') sourceId: string,
    @Query('q') q: string,
    @Query('sortBy') sortBy: 'latest' | 'popular' | 'oldest',
  ) {
    try {
      return await this.newsService.findAll(
        Number(page) || 1,
        Number(limit) || 20,
        sourceId,
        q,
        sortBy,
      );
    } catch (error) {
      console.error('Error in findAll news controller:', error);
      return { items: [], total: 0, page: 1, limit: 20, totalPages: 0 };
    }
  }

  @Get('breaking/list')
  async getBreakingNews() {
    try {
      return await this.newsService.getBreakingNews();
    } catch (error) {
      console.error('Error in getBreakingNews controller:', error);
      // Return empty array instead of throwing to prevent 500 error
      return [];
    }
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.newsService.findOne(id);
  }

  // Admin endpoints (could be protected)
  // @UseGuards(AdminGuard)
  // ... delete, update endpoints if needed for manual curation
}
