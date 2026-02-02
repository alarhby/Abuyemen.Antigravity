import { Controller, Get, Put, Body } from '@nestjs/common';
import { SettingsService } from '../services/settings.service';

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
    },
  ) {
    return this.settingsService.updateSettings(data);
  }
}
