
import { Controller, Get, Post, Body, Patch, Param, Put, Query, UseGuards, Request, Delete } from '@nestjs/common';
import { SheinService } from './shein.service';

@Controller('shein')
export class SheinController {
  constructor(private readonly sheinService: SheinService) {}

  // --- USER ENDPOINTS ---

  @Post('orders')
  createOrder(@Body() body: { userId: string, cartLink: string, description?: string, userName?: string, userPhone?: string }) {
    return this.sheinService.createOrder(body.userId, body.cartLink, body.description, body.userName, body.userPhone);
  }

  @Get('orders')
  getUserOrders(@Query('userId') userId: string) {
    return this.sheinService.getUserOrders(userId);
  }

  @Post('orders/:id/payment-proof')
  uploadPaymentProof(
    @Param('id') id: string,
    @Body() body: { userId: string, proofUrl: string }
  ) {
    return this.sheinService.uploadPaymentProof(id, body.userId, body.proofUrl);
  }

  @Patch('orders/:id/confirm-delivery')
  confirmDelivery(
    @Param('id') id: string,
    @Body() body: { userId: string }
  ) {
    return this.sheinService.confirmDelivery(id, body.userId);
  }

  @Post('reviews')
  addReview(@Body() body: { userId: string, orderId: string, serviceRating: number, appRating: number, deliveryRating: number, comment?: string }) {
      const { userId, orderId, ...data } = body;
      return this.sheinService.addReview(userId, orderId, data);
  }

  // --- ADMIN ENDPOINTS ---

  @Get('admin/orders')
  getAdminOrders(@Query('status') status?: string) {
    return this.sheinService.getAdminOrders(status);
  }

  @Patch('admin/orders/:id/price')
  updateOrderPrice(
    @Param('id') id: string,
    @Body() body: { totalPrice: number, appFee: number, shippingFee: number, currency?: string }
  ) {
    return this.sheinService.updateOrderPrice(id, body.totalPrice, body.appFee, body.shippingFee, body.currency);
  }

  @Patch('admin/orders/:id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body() body: { status: string }
  ) {
    return this.sheinService.updateOrderStatus(id, body.status);
  }
  
  @Patch('admin/orders/:id/shipping')
  updateShippingDetails(
    @Param('id') id: string,
    @Body() body: any // Expecting partial SheinOrder update object
  ) {
      return this.sheinService.updateShippingDetails(id, body);
  }

  @Get('admin/settings')
  getSettings() {
    return this.sheinService.getSettings();
  }

  @Patch('admin/settings')
  updateSettings(@Body() body: any) {
    return this.sheinService.updateSettings(body);
  }

  // --- STATUS MANAGEMENT ENDPOINTS ---

  @Get('admin/statuses')
  getStatuses() {
    return this.sheinService.getStatuses();
  }

  @Post('admin/statuses')
  createStatus(@Body() body: any) {
    return this.sheinService.createStatus(body);
  }

  @Patch('admin/statuses/:id')
  updateStatus(@Param('id') id: string, @Body() body: any) {
    return this.sheinService.updateStatus(id, body);
  }

  @Delete('admin/statuses/:id')
  deleteStatus(@Param('id') id: string) {
    return this.sheinService.deleteStatus(id);
  }
}

