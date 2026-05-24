import {
  Controller,
  Get,
  Param,
  Query,
  Delete,
  Put,
  Patch,
  Body,
  UseGuards,
} from '@nestjs/common';
import { NewsService } from '../services/news.service';
import { ModuleAccess } from '../../../common/decorators/module-access.decorator';
import { ModuleAccessGuard } from '../../../common/guards/module-access.guard';

@UseGuards(ModuleAccessGuard)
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
    @Query('breaking') breaking?: string,
    @Query('timeRange') timeRange?: string,
  ) {
    try {
      return await this.newsService.findAll(
        Number(page) || 1,
        Number(limit) || 20,
        sourceId,
        q,
        sortBy,
        breaking === 'true',
        timeRange,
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
      return [];
    }
  }

  @Get('duplicates')
  async findDuplicates() {
    try {
      return await this.newsService.findDuplicates();
    } catch (error) {
      console.error('Error in findDuplicates controller:', error);
      return [];
    }
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.newsService.findOne(id);
  }

  @ModuleAccess('NEWS')
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.newsService.update(id, data);
  }

  @ModuleAccess('NEWS')
  @Patch(':id/visibility')
  toggleVisibility(
    @Param('id') id: string,
    @Body('isHidden') isHidden: boolean,
  ) {
    return this.newsService.update(id, { isHidden });
  }

  @ModuleAccess('NEWS')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.newsService.remove(id);
  }

  @ModuleAccess('NEWS')
  @Delete('batch/delete')
  async batchDelete(@Body('ids') ids: string[]) {
    return this.newsService.batchDelete(ids);
  }
}
