import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';

export interface HomeScreenOption {
  route: string;
  labelAr: string;
  labelEn: string;
  description: string;
}

export const HOME_SCREEN_PAGES: HomeScreenOption[] = [
  {
    route: '/',
    labelAr: 'الصفحة الرئيسية الشاملة',
    labelEn: 'Super App Home',
    description: 'الواجهة الرئيسية التي تعرض جميع أقسام وخدمات تطبيق أبو يمن',
  },
  {
    route: '/news',
    labelAr: 'أخبار اليمن',
    labelEn: 'Yemen News',
    description: 'آخر الأخبار العاجلة والمصادر الإخبارية المباشرة',
  },
  {
    route: '/ads',
    labelAr: 'الإعلانات المبوبة',
    labelEn: 'Classified Ads',
    description: 'سوق الإعلانات المبوبة والبيع والشراء',
  },
  {
    route: '/rafeeq',
    labelAr: 'رفيق (السفر والطرود)',
    labelEn: 'Rafeeq Travel & Parcels',
    description: 'حجز الرحلات وإرسال الطرود بين المدن',
  },
  {
    route: '/shein',
    labelAr: 'متجر شي إن وسندريلا',
    labelEn: 'Shein & Sandryla Store',
    description: 'التسوق والطلبات من شي إن وسوق سندريلا',
  },
  {
    route: '/mueaqib',
    labelAr: 'خدمات المعقبين',
    labelEn: 'Mueaqib Services',
    description: 'إنجاز المعاملات الحكومية والخدمات العامة',
  },
  {
    route: '/place',
    labelAr: 'دليل الأماكن',
    labelEn: 'Places Directory',
    description: 'دليل المطاعم والخدمات والأماكن المهمة',
  },
  {
    route: '/learning',
    labelAr: 'المنح الدراسية',
    labelEn: 'Scholarships',
    description: 'فرص المنح الدراسية والتعليمية',
  },
  {
    route: '/lms',
    labelAr: 'الدورات التعليمية',
    labelEn: 'LMS Courses',
    description: 'منصة الدورات والتدريب الإلكتروني',
  },
  {
    route: '/posts',
    labelAr: 'المنشورات والمقالات',
    labelEn: 'Posts & Articles',
    description: 'المقالات والمنشورات المجتمعية',
  },
  {
    route: '/embassy',
    labelAr: 'خدمات السفارة',
    labelEn: 'Embassy Services',
    description: 'معلومات وخدمات السفارة والمغتربين',
  },
];

const VALID_HOME_ROUTES = new Set(HOME_SCREEN_PAGES.map((p) => p.route));

@Injectable()
export class SettingsService {
  private backupPath = path.join(process.cwd(), 'settings_backup.json');

  constructor(private prisma: PrismaService) {}

  private getDefaultSettings() {
    return {
      id: 'main',
      breakingKeywords: ['عاجل', 'هام', 'خطير', 'طارئ'],
      breakingTimeWindow: 30,
      maxBreakingNews: 5,
      autoFetchInterval: 15,
      enableNightMode: false,
      nightStartHour: 22,
      nightEndHour: 8,
      nightInterval: 60,
      androidMinVersion: '1.0.0',
      androidStoreUrl: 'market://details?id=com.abuyemen.app',
      iosMinVersion: '1.0.0',
      iosStoreUrl: 'itms-apps://itunes.apple.com/app/id6470000000',
      homeScreenEnabled: true,
      homeScreenPage: '/',
    };
  }

  private getLocalSettings() {
    try {
      if (fs.existsSync(this.backupPath)) {
        return JSON.parse(fs.readFileSync(this.backupPath, 'utf8'));
      }
    } catch (e) {
      console.warn('⚠️ Failed to read local settings backup:', e.message);
    }
    return null;
  }

  private saveLocalSettings(settings: any) {
    try {
      fs.writeFileSync(
        this.backupPath,
        JSON.stringify(settings, null, 2),
        'utf8',
      );
    } catch (e) {
      console.warn('⚠️ Failed to save local settings backup:', e.message);
    }
  }

  async getSettings() {
    try {
      let settings = await this.prisma.newsSettings.findUnique({
        where: { id: 'main' },
      });

      // Create default settings if not exists
      if (!settings) {
        settings = await this.prisma.newsSettings.create({
          data: {
            id: 'main',
            breakingKeywords: JSON.stringify(['عاجل', 'هام', 'خطير', 'طارئ']),
            breakingTimeWindow: 30,
            maxBreakingNews: 5,
            autoFetchInterval: 15,
            enableNightMode: false,
            nightStartHour: 22,
            nightEndHour: 8,
            nightInterval: 60,
            androidMinVersion: '1.0.0',
            androidStoreUrl: 'market://details?id=com.abuyemen.app',
            iosMinVersion: '1.0.0',
            iosStoreUrl: 'itms-apps://itunes.apple.com/app/id6470000000',
            homeScreenEnabled: true,
            homeScreenPage: '/',
          },
        });
      }

      const parsed = {
        ...this.getDefaultSettings(),
        ...settings,
        breakingKeywords: JSON.parse(settings.breakingKeywords),
        homeScreenEnabled: settings.homeScreenEnabled ?? true,
        homeScreenPage: settings.homeScreenPage || '/',
      };
      this.saveLocalSettings(parsed);
      return parsed;
    } catch (error) {
      console.warn(
        '⚠️ Database offline or missing columns. Falling back to local settings backup:',
        error.message,
      );
      const local = this.getLocalSettings();
      if (local) {
        return {
          ...this.getDefaultSettings(),
          ...local,
        };
      }

      return this.getDefaultSettings();
    }
  }

  async getHomeScreenConfig() {
    const settings = await this.getSettings();
    const enabled = settings.homeScreenEnabled !== false;
    const configuredRoute =
      typeof settings.homeScreenPage === 'string' &&
      VALID_HOME_ROUTES.has(settings.homeScreenPage)
        ? settings.homeScreenPage
        : '/';

    return {
      enabled,
      homeScreenPage: enabled ? configuredRoute : '/',
      configuredPage: configuredRoute,
      availablePages: HOME_SCREEN_PAGES,
    };
  }

  async updateSettings(data: {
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
    homeScreenEnabled?: boolean;
    homeScreenPage?: string;
  }) {
    if (
      data.homeScreenPage !== undefined &&
      !VALID_HOME_ROUTES.has(data.homeScreenPage)
    ) {
      throw new BadRequestException(
        `Invalid homeScreenPage "${data.homeScreenPage}". Allowed routes: ${Array.from(VALID_HOME_ROUTES).join(', ')}`,
      );
    }

    try {
      const updateData: any = { ...data };

      if (data.breakingKeywords) {
        updateData.breakingKeywords = JSON.stringify(data.breakingKeywords);
      }

      const settings = await this.prisma.newsSettings.upsert({
        where: { id: 'main' },
        update: updateData,
        create: {
          id: 'main',
          breakingKeywords: JSON.stringify(
            data.breakingKeywords || ['عاجل', 'هام', 'خطير', 'طارئ'],
          ),
          breakingTimeWindow: data.breakingTimeWindow || 30,
          maxBreakingNews: data.maxBreakingNews || 5,
          autoFetchInterval: data.autoFetchInterval || 15,
          enableNightMode: data.enableNightMode || false,
          nightStartHour: data.nightStartHour || 22,
          nightEndHour: data.nightEndHour || 8,
          nightInterval: data.nightInterval || 60,
          androidMinVersion: data.androidMinVersion || '1.0.0',
          androidStoreUrl:
            data.androidStoreUrl || 'market://details?id=com.abuyemen.app',
          iosMinVersion: data.iosMinVersion || '1.0.0',
          iosStoreUrl:
            data.iosStoreUrl ||
            'itms-apps://itunes.apple.com/app/id6470000000',
          homeScreenEnabled: data.homeScreenEnabled ?? true,
          homeScreenPage: data.homeScreenPage || '/',
        },
      });

      const parsed = {
        ...this.getDefaultSettings(),
        ...settings,
        breakingKeywords: JSON.parse(settings.breakingKeywords),
        homeScreenEnabled: settings.homeScreenEnabled ?? true,
        homeScreenPage: settings.homeScreenPage || '/',
      };
      this.saveLocalSettings(parsed);
      return parsed;
    } catch (error) {
      console.warn(
        '⚠️ Database offline or missing columns. Saving settings to local backup file:',
        error.message,
      );
      const currentLocal = {
        ...this.getDefaultSettings(),
        ...(this.getLocalSettings() || {}),
      };

      const merged = {
        ...currentLocal,
        ...data,
      };
      this.saveLocalSettings(merged);
      return merged;
    }
  }
}
