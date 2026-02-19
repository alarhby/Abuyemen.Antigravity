import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SheinOrder, SheinReview, SheinSettings } from '@prisma/client';

@Injectable()
export class SheinService {
  constructor(private prisma: PrismaService) {}

  // USER Methods

  async createOrder(
    userId: string,
    cartLink: string,
    description?: string,
    userName?: string,
    userPhone?: string,
  ): Promise<SheinOrder> {
    console.log('createOrder called with:', {
      userId,
      cartLink,
      description,
      userName,
      userPhone,
    });

    // Ensure user exists
    if (userName) {
      const email = userPhone
        ? `${userPhone.replace(/\+/g, '')}@temp.abuyemen.com`
        : `${userId}@temp.abuyemen.com`;
      console.log('Upserting user:', { userId, userName, userPhone, email });

      await this.prisma.user.upsert({
        where: { id: userId },
        update: { name: userName, phone: userPhone },
        create: {
          id: userId,
          name: userName,
          phone: userPhone,
          email,
          password: 'hashed_placeholder_password',
        },
      });

      console.log('User upserted successfully');
    }

    // Settings logic
    console.log('Checking settings...');
    let settings = await this.prisma.sheinSettings.findUnique({
      where: { id: 'main' },
    });
    if (!settings) {
      console.log('Creating default settings...');
      settings = await this.prisma.sheinSettings.create({
        data: { id: 'main', feeType: 'FIXED', feeValue: 0 },
      });
    }
    console.log('Settings ready');

    console.log('Creating order...');
    const order = await this.prisma.sheinOrder.create({
      data: {
        userId,
        cartLink,
        description: description || null,
        status: 'PENDING',
      },
    });

    console.log('Order created:', order);
    return order;
  }

  async getUserOrders(userId: string): Promise<SheinOrder[]> {
    return this.prisma.sheinOrder.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { user: false },
    });
  }

  async uploadPaymentProof(
    orderId: string,
    userId: string,
    proofUrl: string,
  ): Promise<SheinOrder> {
    const order = await this.prisma.sheinOrder.findFirst({
      where: { id: orderId, userId },
    });

    if (!order) {
      throw new NotFoundException('Order not found or not owned by user');
    }

    return this.prisma.sheinOrder.update({
      where: { id: orderId },
      data: {
        paymentProofUrl: proofUrl,
        status: 'PAYMENT_PENDING',
      },
    });
  }

  async confirmDelivery(orderId: string, userId: string): Promise<SheinOrder> {
    const order = await this.prisma.sheinOrder.findFirst({
      where: { id: orderId, userId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return this.prisma.sheinOrder.update({
      where: { id: orderId },
      data: { status: 'DELIVERED' },
    });
  }

  async addReview(
    userId: string,
    orderId: string,
    data: any,
  ): Promise<SheinReview> {
    // Check if order is delivered
    const order = await this.prisma.sheinOrder.findFirst({
      where: { id: orderId, userId, status: 'DELIVERED' },
    });
    if (!order)
      throw new NotFoundException('Order not found or not eligible for review');

    return this.prisma.sheinReview.create({
      data: {
        userId,
        orderId,
        ...data,
      },
    });
  }

  // ADMIN Methods

  async getAdminOrders(status?: string): Promise<SheinOrder[]> {
    const where = status ? { status } : {};
    return this.prisma.sheinOrder.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { user: true },
    });
  }

  async updateOrderPrice(
    id: string,
    totalPrice: number,
    appFee: number,
    shippingFee: number,
    currency: string = 'SAR',
  ): Promise<SheinOrder> {
    const finalPrice = totalPrice + appFee + shippingFee;
    return this.prisma.sheinOrder.update({
      where: { id },
      data: {
        totalPrice,
        appFee,
        shippingFee,
        finalPrice,
        currency,
      },
    });
  }

  async updateOrderStatus(id: string, status: string): Promise<SheinOrder> {
    return this.prisma.sheinOrder.update({
      where: { id },
      data: { status },
    });
  }

  async updateShippingDetails(id: string, details: any): Promise<SheinOrder> {
    // details could include yemenShipmentDetails, trackingNumber, or other logisitical info
    return this.prisma.sheinOrder.update({
      where: { id },
      data: {
        ...details,
      },
    });
  }

  async getSettings(): Promise<SheinSettings> {
    let settings = await this.prisma.sheinSettings.findUnique({
      where: { id: 'main' },
    });
    if (!settings) {
      settings = await this.prisma.sheinSettings.create({
        data: { id: 'main', feeType: 'FIXED', feeValue: 0 },
      });
    }
    return settings;
  }

  async updateSettings(data: any): Promise<SheinSettings> {
    return this.prisma.sheinSettings.update({
      where: { id: 'main' },
      data,
    });
  }

  // --- STATUS MANAGEMENT ---

  async getStatuses() {
    let statuses = await this.prisma.sheinStatus.findMany({
      orderBy: { order: 'asc' },
    });

    if (statuses.length === 0) {
      const defaults = [
        {
          labelAr: 'بانتظار المراجعة',
          labelEn: 'Pending Review',
          value: 'PENDINGREVIEW',
          color: '#F59E0B',
          order: 1,
        },
        {
          labelAr: 'بانتظار السداد',
          labelEn: 'Pending Payment',
          value: 'PENDINGPAYMENT',
          color: '#3B82F6',
          order: 2,
        },
        {
          labelAr: 'مدفوع',
          labelEn: 'Paid',
          value: 'PAID',
          color: '#10B981',
          order: 3,
        },
        {
          labelAr: 'تم الشراء',
          labelEn: 'Purchased',
          value: 'PURCHASED',
          color: '#8B5CF6',
          order: 4,
        },
        {
          labelAr: 'في الطريق لليمن',
          labelEn: 'Shipped to Yemen',
          value: 'SHIPPED_TO_YEMEN',
          color: '#10B981',
          order: 5,
        },
        {
          labelAr: 'جاهز للاستلام',
          labelEn: 'Ready for Pickup',
          value: 'READY_FOR_PICKUP',
          color: '#059669',
          order: 6,
        },
        {
          labelAr: 'مكتمل',
          labelEn: 'Delivered',
          color: '#6B7280',
          value: 'DELIVERED',
          order: 7,
        },
        {
          labelAr: 'ملغي',
          labelEn: 'Cancelled',
          color: '#EF4444',
          value: 'CANCELLED',
          order: 8,
        },
      ];

      for (const item of defaults) {
        await this.prisma.sheinStatus.create({ data: item });
      }

      statuses = await this.prisma.sheinStatus.findMany({
        orderBy: { order: 'asc' },
      });
    }

    return statuses;
  }

  async createStatus(data: any) {
    return this.prisma.sheinStatus.create({ data });
  }

  async updateStatus(id: string, data: any) {
    return this.prisma.sheinStatus.update({
      where: { id },
      data,
    });
  }

  async deleteStatus(id: string) {
    return this.prisma.sheinStatus.delete({
      where: { id },
    });
  }
}
