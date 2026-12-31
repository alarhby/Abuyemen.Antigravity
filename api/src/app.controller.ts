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
    let androidLatest = '1.0.10';
    let androidMin = '1.0.0';
    let androidUrl = 'market://details?id=com.suhail.myapp';
    let iosLatest = '1.0.10';
    let iosMin = '1.0.0';
    let iosUrl = 'itms-apps://itunes.apple.com/app/id6470000000';

    try {
      const settings = await this.prisma.newsSettings.findUnique({
        where: { id: 'main' },
      });
      if (settings) {
        if (settings.androidMinVersion) {
          androidLatest = settings.androidMinVersion;
        }
        androidUrl = settings.androidStoreUrl || androidUrl;
        if (settings.iosMinVersion) {
          iosLatest = settings.iosMinVersion;
        }
        iosUrl = settings.iosStoreUrl || iosUrl;
      }
    } catch (error) {
      console.warn('⚠️ Failed to fetch app version from DB, falling back to default values:', error.message);
    }

    const resMinVersion = min || (platform === 'ios' ? iosMin : androidMin);
    const resLatestVersion = latest || (platform === 'ios' ? iosLatest : androidLatest);

    return {
      latestVersion: resLatestVersion,
      minimumVersion: resMinVersion,
      playStoreUrl: androidUrl,
      appStoreUrl: iosUrl,
      releaseNotes: {
        ar: 'تحسينات جديدة في الأداء وتجربة المستخدم وإضافة التحقق التلقائي من التحديثات.',
        en: 'New performance improvements, UI enhancements, and automatic update checks.',
      },
    };
  }
}
