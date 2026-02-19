import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getSettings() {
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
        },
      });
    }

    return {
      ...settings,
      breakingKeywords: JSON.parse(settings.breakingKeywords),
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
  }) {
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
      },
    });

    return {
      ...settings,
      breakingKeywords: JSON.parse(settings.breakingKeywords),
    };
  }
}
