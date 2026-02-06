import { Module } from '@nestjs/common';
import { ClassifiedAdsService } from './classified-ads.service';
import { ClassifiedAdsController } from './classified-ads.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ModuleAccessGuard } from '../common/guards/module-access.guard';

@Module({
  imports: [PrismaModule],
  controllers: [ClassifiedAdsController],
  providers: [ClassifiedAdsService, ModuleAccessGuard],
  exports: [ClassifiedAdsService],
})
export class ClassifiedAdsModule {}
