import { Controller, Get, UseGuards } from '@nestjs/common';
import { StatsService } from './stats.service';
import { ModuleAccess } from '../common/decorators/module-access.decorator';
import { ModuleAccessGuard } from '../common/guards/module-access.guard';

@UseGuards(ModuleAccessGuard)
@ModuleAccess('STATS')
@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('dashboard')
  async getDashboardStats() {
    return this.statsService.getDashboardStats();
  }
}
