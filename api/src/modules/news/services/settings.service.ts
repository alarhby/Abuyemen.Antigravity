import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SettingsService {
  private backupPath = path.join(process.cwd(), 'settings_backup.json');

  constructor(private prisma: PrismaService) {}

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
      fs.writeFileSync(this.backupPath, JSON.stringify(settings, null, 2), 'utf8');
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
          },
        });
      }

      const parsed = {
        ...settings,
        breakingKeywords: JSON.parse(settings.breakingKeywords),
      };
      this.saveLocalSettings(parsed);
      return parsed;
    } catch (error) {
      console.warn('⚠️ Database offline or missing columns. Falling back to local settings backup:', error.message);
      const local = this.getLocalSettings();
      if (local) return local;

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
      };
    }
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
  }) {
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
          androidStoreUrl: data.androidStoreUrl || 'market://details?id=com.abuyemen.app',
          iosMinVersion: data.iosMinVersion || '1.0.0',
          iosStoreUrl: data.iosStoreUrl || 'itms-apps://itunes.apple.com/app/id6470000000',
        },
      });

      const parsed = {
        ...settings,
        breakingKeywords: JSON.parse(settings.breakingKeywords),
      };
      this.saveLocalSettings(parsed);
      return parsed;
    } catch (error) {
      console.warn('⚠️ Database offline or missing columns. Saving settings to local backup file:', error.message);
      const currentLocal = this.getLocalSettings() || {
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
