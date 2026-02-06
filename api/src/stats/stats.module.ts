import { Module } from '@nestjs/common';
import { StatsService } from './stats.service';
import { StatsController } from './stats.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ModuleAccessGuard } from '../common/guards/module-access.guard';

@Module({
  imports: [PrismaModule],
  controllers: [StatsController],
  providers: [StatsService, ModuleAccessGuard],
  exports: [StatsService],
})
export class StatsModule {}
