import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { LearningController } from './learning.controller';
import { LearningService } from './learning.service';
import { LearningScraperService } from './learning-scraper.service';

@Module({
  imports: [HttpModule],
  controllers: [LearningController],
  providers: [PrismaService, LearningService, LearningScraperService],
  exports: [LearningService],
})
export class LearningModule {}
