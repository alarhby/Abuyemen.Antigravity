import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Put,
  Query,
  UseGuards,
  Request,
  Delete,
} from '@nestjs/common';
import { SheinService } from './shein.service';
import { ModuleAccess } from '../common/decorators/module-access.decorator';
import { ModuleAccessGuard } from '../common/guards/module-access.guard';

@Controller('shein')
export class SheinController {
  constructor(private readonly sheinService: SheinService) {}

  // --- USER ENDPOINTS ---

  @Post('orders')
  createOrder(
    @Body()
    body: {
      userId: string;
      cartLink: string;
      description?: string;
      userName?: string;
      userPhone?: string;
    },
  ) {
    return this.sheinService.createOrder(
      body.userId,
      body.cartLink,
      body.description,
      body.userName,
      body.userPhone,
    );
  }

  @Get('orders')
  getUserOrders(@Query('userId') userId: string) {
    return this.sheinService.getUserOrders(userId);
  }

  @Post('orders/:id/payment-proof')
  uploadPaymentProof(
    @Param('id') id: string,
    @Body() body: { userId: string; proofUrl: string },
  ) {
    return this.sheinService.uploadPaymentProof(id, body.userId, body.proofUrl);
  }

  @Patch('orders/:id/confirm-delivery')
  confirmDelivery(@Param('id') id: string, @Body() body: { userId: string }) {
    return this.sheinService.confirmDelivery(id, body.userId);
  }

  @Post('reviews')
  addReview(
    @Body()
    body: {
      userId: string;
      orderId: string;
      serviceRating: number;
      appRating: number;
      deliveryRating: number;
      comment?: string;
    },
  ) {
    const { userId, orderId, ...data } = body;
    return this.sheinService.addReview(userId, orderId, data);
  }

  // --- ADMIN ENDPOINTS ---

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SHEIN')
  @Get('admin/orders')
  getAdminOrders(@Query('status') status?: string) {
    return this.sheinService.getAdminOrders(status);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SHEIN')
  @Patch('admin/orders/:id/price')
  updateOrderPrice(
    @Param('id') id: string,
    @Body()
    body: {
      totalPrice: number;
      appFee: number;
      shippingFee: number;
      currency?: string;
    },
  ) {
    return this.sheinService.updateOrderPrice(
      id,
      body.totalPrice,
      body.appFee,
      body.shippingFee,
      body.currency,
    );
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SHEIN')
  @Patch('admin/orders/:id/status')
  updateOrderStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.sheinService.updateOrderStatus(id, body.status);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SHEIN')
  @Patch('admin/orders/:id/shipping')
  updateShippingDetails(
    @Param('id') id: string,
    @Body() body: any, // Expecting partial SheinOrder update object
  ) {
    return this.sheinService.updateShippingDetails(id, body);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SHEIN')
  @Get('admin/settings')
  getSettings() {
    return this.sheinService.getSettings();
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SHEIN')
  @Patch('admin/settings')
  updateSettings(@Body() body: any) {
    return this.sheinService.updateSettings(body);
  }

  // --- STATUS MANAGEMENT ENDPOINTS ---

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SHEIN')
  @Get('admin/statuses')
  getStatuses() {
    return this.sheinService.getStatuses();
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SHEIN')
  @Post('admin/statuses')
  createStatus(@Body() body: any) {
    return this.sheinService.createStatus(body);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SHEIN')
  @Patch('admin/statuses/:id')
  updateStatus(@Param('id') id: string, @Body() body: any) {
    return this.sheinService.updateStatus(id, body);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SHEIN')
  @Delete('admin/statuses/:id')
  deleteStatus(@Param('id') id: string) {
    return this.sheinService.deleteStatus(id);
  }
}
