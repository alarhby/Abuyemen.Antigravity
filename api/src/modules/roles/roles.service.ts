import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Role, Prisma } from '@prisma/client';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<Role[]> {
    return this.prisma.role.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string): Promise<Role | null> {
    return this.prisma.role.findUnique({
      where: { id },
    });
  }

  async create(
    data: Prisma.RoleCreateInput & { modules?: string[] },
  ): Promise<Role> {
    return this.prisma.role.create({
      data,
    });
  }

  async update(
    id: string,
    data: Prisma.RoleUpdateInput & { modules?: string[] },
  ): Promise<Role> {
    const { modules, ...rest } = data as Prisma.RoleUpdateInput & {
      modules?: string[];
    };

    return this.prisma.role.update({
      where: { id },
      data: {
        ...rest,
        ...(modules ? { modules: { set: modules } } : {}),
      },
    });
  }

  async delete(id: string): Promise<Role> {
    return this.prisma.role.delete({
      where: { id },
    });
  }
  async seedRoles() {
    const defaultRoles = [
      { name: 'Admin', description: 'مدير نظام - صلاحيات كاملة' },
      { name: 'User', description: 'مستخدم عادي - تصفح واستخدام' },
      { name: 'Driver', description: 'سائق - لإدارة الرحلات والطلبات' },
      { name: 'Passenger', description: 'راكب - لحجز الرحلات' },
      { name: 'Trader', description: 'تاجر - لإدارة المنتجات والأعمال' },
    ];
    // TODO: Implement seed logic
  }
}
