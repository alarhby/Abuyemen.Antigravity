import { Controller, Get, Query } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('app/version')
  getAppVersion(
    @Query('min') min?: string,
    @Query('latest') latest?: string,
  ) {
    return {
      latestVersion: latest || '1.0.2',
      minimumVersion: min || '1.0.2',
      playStoreUrl: 'market://details?id=com.abuyemen.app',
      appStoreUrl: 'itms-apps://itunes.apple.com/app/id6470000000',
      releaseNotes: {
        ar: 'تم تحسين الأداء العام وحل بعض المشاكل التقنية في تسجيل الدخول والدفع.',
        en: 'Performance enhancements and critical bug fixes in login and checkout processes.'
      }
    };
  }
}
