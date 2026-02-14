import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats(): Promise<any> {
    const [
      totalUsers,
      totalContent,
      totalListings,
      totalTrips,
      totalPromotions,
    ] = await Promise.all([
      this.prisma.user.count().catch(() => 0),
      this.prisma.content.count().catch(() => 0),
      this.prisma.listing.count().catch(() => 0),
      this.prisma.trip.count().catch(() => 0),
      this.prisma.promotion.count().catch(() => 0),
    ]);

    return {
      totalUsers,
      totalContent,
      totalListings,
      totalTrips,
      totalPromotions,
      totalProducts: 0,
      totalOrders: 0,
      totalRevenue: 0,
      pendingOrders: 0,
      recentOrders: [],
      lowStockProducts: [],
      activeDrivers: 0,
      totalBusinesses: 0,
      recentActivity: 0,
      growthRate: 0,
    };
  }
}
