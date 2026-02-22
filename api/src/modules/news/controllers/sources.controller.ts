import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseGuards,
} from '@nestjs/common';
import { SourcesService } from '../services/sources.service';
import { FetcherService } from '../services/fetcher.service';
import { Prisma } from '@prisma/client';
import { ModuleAccess } from '../../../common/decorators/module-access.decorator';
import { ModuleAccessGuard } from '../../../common/guards/module-access.guard';

@UseGuards(ModuleAccessGuard)
@Controller('sources')
export class SourcesController {
  constructor(
    private readonly sourcesService: SourcesService,
    private readonly fetcherService: FetcherService,
  ) {}

  @ModuleAccess('NEWS')
  @Post()
  create(@Body() createSourceDto: Prisma.NewsSourceCreateInput) {
    return this.sourcesService.create(createSourceDto);
  }

  @Get()
  async findAll() {
    try {
      return await this.sourcesService.findAll();
    } catch (error) {
      console.error('Error in findAll sources controller:', error);
      return [];
    }
  }

  @ModuleAccess('NEWS')
  @Delete('news/all')
  async clearAllNews() {
    return this.sourcesService.clearAllNews();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sourcesService.findOne(id);
  }

  @ModuleAccess('NEWS')
  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateSourceDto: Prisma.NewsSourceUpdateInput,
  ) {
    return this.sourcesService.update(id, updateSourceDto);
  }

  @ModuleAccess('NEWS')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.sourcesService.remove(id);
  }

  @ModuleAccess('NEWS')
  @Post(':id/fetch')
  async triggerFetch(@Param('id') id: string) {
    const source = await this.sourcesService.findOne(id);
    if (!source) throw new Error('Source not found');
    return this.fetcherService.fetchSource(source);
  }

  @ModuleAccess('NEWS')
  @Post('fetch-all')
  async triggerFetchAll() {
    return this.fetcherService.runFetcher();
  }

  @ModuleAccess('NEWS')
  @Delete(':id/news')
  async clearNews(@Param('id') id: string) {
    return this.sourcesService.clearNews(id);
  }
}
