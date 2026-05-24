import { Controller, Get, Patch, Param, Query, Post, Body, Delete } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller('v1/notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async getUserNotifications(@Query('userId') userId: string) {
    return this.notificationsService.getUserNotifications(userId);
  }

  @Get('unread-count')
  async getUnreadCount(@Query('userId') userId: string) {
    return this.notificationsService.getUnreadCount(userId);
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(id);
  }

  @Patch('read-all')
  async markAllAsRead(@Query('userId') userId: string) {
    return this.notificationsService.markAllAsRead(userId);
  }

  @Post('register-token')
  async registerToken(@Body() body: { token: string; userId?: string }) {
    return this.notificationsService.registerExpoToken(body.token, body.userId);
  }

  @Post('broadcast')
  async broadcast(@Body() body: { title: string; body: string; data?: any }) {
    return this.notificationsService.broadcastPushNotification(body.title, body.body, body.data);
  }

  @Get('devices')
  async getAllDevices() {
    return this.notificationsService.getAllDevices();
  }

  @Post('devices')
  async createDevice(@Body() body: { token: string; userId?: string | null }) {
    return this.notificationsService.createDevice(body.token, body.userId);
  }

  @Patch('devices/:id')
  async updateDevice(
    @Param('id') id: string,
    @Body() body: { token?: string; userId?: string | null },
  ) {
    return this.notificationsService.updateDevice(id, body);
  }

  @Delete('devices/:id')
  async deleteDevice(@Param('id') id: string) {
    return this.notificationsService.deleteDevice(id);
  }
}
