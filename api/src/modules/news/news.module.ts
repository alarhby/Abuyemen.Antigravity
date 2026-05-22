import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { HttpModule } from '@nestjs/axios';
import { PrismaService } from '../../prisma/prisma.service';
import { FetcherService } from './services/fetcher.service';
import { NewsService } from './services/news.service';
import { SourcesService } from './services/sources.service';
import { SettingsService } from './services/settings.service';
import { NewsController } from './controllers/news.controller';
import { SourcesController } from './controllers/sources.controller';
import { SettingsController } from './controllers/settings.controller';
import { NewsScheduler } from './scheduler/news.scheduler';
import { ModuleAccessGuard } from '../../common/guards/module-access.guard';
import { NotificationsModule } from '../../notifications/notifications.module';

@Module({
  imports: [HttpModule, ScheduleModule.forRoot(), NotificationsModule],
  controllers: [SettingsController, SourcesController, NewsController],
  providers: [
    PrismaService, // Assuming it's global or available
    FetcherService,
    NewsService,
    SourcesService,
    SettingsService,
    NewsScheduler,
    ModuleAccessGuard,
  ],
  exports: [NewsService, SourcesService, SettingsService],
})
export class NewsModule {}
