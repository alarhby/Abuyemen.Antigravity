import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ContentService } from './content.service';
import { ModuleAccess } from '../common/decorators/module-access.decorator';
import { ModuleAccessGuard } from '../common/guards/module-access.guard';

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

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('CONTENT')
  @Get('sync')
  async forceSync() {
    await this.contentService.syncNews();
    return { message: 'Sync triggered' };
  }
}
