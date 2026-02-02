import { Controller, Get, Param } from '@nestjs/common';
import { ContentService } from './content.service';

@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Get('news')
  findAllNews() {
    return this.contentService.findAllNews();
  }

  @Get('news/:id')
  findOne(@Param('id') id: string) {
    return this.contentService.findOne(id);
  }

  @Get('sync')
  async forceSync() {
    await this.contentService.syncNews();
    return { message: 'Sync triggered' };
  }
}
