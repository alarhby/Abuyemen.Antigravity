import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PromotionsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.promotion.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  async findAllAdmin() {
    return this.prisma.promotion.findMany({
      orderBy: { order: 'asc' },
    });
  }

  async create(data: any) {
    return this.prisma.promotion.create({ data });
  }

  async update(id: string, data: any) {
    return this.prisma.promotion.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return this.prisma.promotion.delete({
      where: { id },
    });
  }
}
