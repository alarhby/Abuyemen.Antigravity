import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async getUserNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async getUnreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: { userId, isRead: false },
    });
    return { count };
  }

  async markAsRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async registerExpoToken(token: string, userId?: string) {
    if (!token || !token.startsWith('ExponentPushToken')) {
      return {
        success: false,
        message: 'Invalid token format. Must start with ExponentPushToken',
      };
    }

    try {
      const result = await this.prisma.expoPushToken.upsert({
        where: { token },
        update: { userId: userId || null },
        create: { token, userId: userId || null },
      });
      return { success: true, data: result };
    } catch (error) {
      console.error('Error registering Expo token:', error);
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      return { success: false, error: errorMessage };
    }
  }

  async sendPushNotification(
    tokens: string[],
    title: string,
    body: string,
    data?: Record<string, any>,
  ) {
    if (!tokens || tokens.length === 0) return { success: true, sentCount: 0 };

    const validTokens = tokens.filter(
      (t) => t && t.startsWith('ExponentPushToken'),
    );
    if (validTokens.length === 0) return { success: true, sentCount: 0 };

    const chunks: string[][] = [];
    const chunkSize = 100;
    for (let i = 0; i < validTokens.length; i += chunkSize) {
      chunks.push(validTokens.slice(i, i + chunkSize));
    }

    let sentCount = 0;
    for (const chunk of chunks) {
      const messages = chunk.map((token) => ({
        to: token,
        sound: 'default',
        title,
        body,
        data: {
          title,
          body,
          ...(data || {}),
        },
      }));

      try {
        const response = await fetch('https://exp.host/--/api/v2/push/send', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Accept-Encoding': 'gzip, deflate',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(messages),
        });

        if (response.ok) {
          await response.json();
          sentCount += chunk.length;
        } else {
          console.error(
            'Expo push notification chunk failed:',
            response.status,
            response.statusText,
          );
        }
      } catch (error) {
        console.error('Error sending push notification chunk:', error);
      }
    }

    return { success: true, sentCount };
  }

  async broadcastPushNotification(
    title: string,
    body: string,
    data?: Record<string, any>,
  ) {
    try {
      const tokens = await this.prisma.expoPushToken.findMany({
        select: { token: true },
      });

      const tokenStrings = tokens.map((t) => t.token);
      return this.sendPushNotification(tokenStrings, title, body, data);
    } catch (error) {
      console.error('Error broadcasting push notification:', error);
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      return { success: false, error: errorMessage };
    }
  }

  async getAllDevices() {
    try {
      return await this.prisma.expoPushToken.findMany({
        include: {
          user: {
            select: {
              name: true,
              email: true,
              phone: true,
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      });
    } catch (error) {
      console.error('Error fetching registered devices:', error);
      throw error;
    }
  }
}
