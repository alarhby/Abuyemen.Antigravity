import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { FetcherService } from '../services/fetcher.service';

@Injectable()
export class NewsScheduler {
  private readonly logger = new Logger(NewsScheduler.name);

  constructor(private readonly fetcherService: FetcherService) {}

  // Run every 15 minutes by default
  // Ideally this should be dynamic based on DB settings, but starting simple
  @Cron('*/15 * * * *')
  async handleCron() {
    this.logger.debug('Running scheduled news fetch...');
    await this.fetcherService.runFetcher();
  }
}
