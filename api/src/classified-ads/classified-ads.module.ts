import { Module } from '@nestjs/common';
import { ClassifiedAdsService } from './classified-ads.service';
import { ClassifiedAdsController } from './classified-ads.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ClassifiedAdsController],
  providers: [ClassifiedAdsService],
  exports: [ClassifiedAdsService],
})
export class ClassifiedAdsModule {}
