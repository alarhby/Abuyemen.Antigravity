import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { SettingsService } from '../services/settings.service';
import { ModuleAccess } from '../../../common/decorators/module-access.decorator';
import { ModuleAccessGuard } from '../../../common/guards/module-access.guard';

@UseGuards(ModuleAccessGuard)
@ModuleAccess('NEWS')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  getSettings() {
    return this.settingsService.getSettings();
  }

  @Put()
  updateSettings(
    @Body()
    data: {
      breakingKeywords?: string[];
      breakingTimeWindow?: number;
      maxBreakingNews?: number;
      autoFetchInterval?: number;
      enableNightMode?: boolean;
      nightStartHour?: number;
      nightEndHour?: number;
      nightInterval?: number;
      androidMinVersion?: string;
      androidStoreUrl?: string;
      iosMinVersion?: string;
      iosStoreUrl?: string;
    },
  ) {
    return this.settingsService.updateSettings(data);
  }
}
