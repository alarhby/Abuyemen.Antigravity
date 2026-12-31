import { Controller, Get, Query } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      service: 'abuyemen-api',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('app/version')
  async getAppVersion(
    @Query('platform') platform?: string,
    @Query('min') min?: string,
    @Query('latest') latest?: string,
  ) {
    let androidMin = '1.0.2';
    let androidUrl = 'market://details?id=com.suhail.myapp';
    let iosMin = '1.0.2';
    let iosUrl = 'itms-apps://itunes.apple.com/app/id6470000000';

    try {
      const settings = await this.prisma.newsSettings.findUnique({
        where: { id: 'main' },
      });
      if (settings) {
        androidMin = settings.androidMinVersion || androidMin;
        androidUrl = settings.androidStoreUrl || androidUrl;
        iosMin = settings.iosMinVersion || iosMin;
        iosUrl = settings.iosStoreUrl || iosUrl;
      }
    } catch (error) {
      console.warn('⚠️ Failed to fetch app version from DB, falling back to default values:', error.message);
    }

    // Determine values based on requesting platform
    let resMinVersion = min || '1.0.2';
    let resLatestVersion = latest || '1.0.2';

    if (platform === 'android') {
      resMinVersion = androidMin;
      resLatestVersion = androidMin;
    } else if (platform === 'ios') {
      resMinVersion = iosMin;
      resLatestVersion = iosMin;
    } else {
      resMinVersion = androidMin;
      resLatestVersion = androidMin;
    }

    return {
      latestVersion: resLatestVersion,
      minimumVersion: resMinVersion,
      playStoreUrl: androidUrl,
      appStoreUrl: iosUrl,
      releaseNotes: {
        ar: 'تم تحسين الأداء العام وحل بعض المشاكل التقنية في تسجيل الدخول والدفع.',
        en: 'Performance enhancements and critical bug fixes in login and checkout processes.'
      }
    };
  }
}
