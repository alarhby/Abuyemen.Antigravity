import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { User, Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.UserWhereUniqueInput;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput;
  }): Promise<User[]> {
    const { skip, take, cursor, where, orderBy } = params;
    return this.prisma.user.findMany({
      skip,
      take,
      cursor,
      where,
      orderBy,
      include: {
        roleData: true,
      },
    });
  }

  async findOne(
    userWhereUniqueInput: Prisma.UserWhereUniqueInput,
  ): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: userWhereUniqueInput,
      include: {
        roleData: true,
      },
    });
  }

  private buildPhoneVariants(rawPhone: string): string[] {
    const ascii = rawPhone
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[\s\-\(\)]/g, '');
    const variants = new Set<string>([rawPhone.trim(), ascii]);

    let local = ascii.replace(/^\+/, '');
    if (local.startsWith('966')) {
      const rest = local.slice(3);
      variants.add(`+966${rest}`);
      variants.add(`966${rest}`);
      variants.add(`0${rest}`);
      variants.add(rest);
    } else if (local.startsWith('967')) {
      const rest = local.slice(3);
      variants.add(`+967${rest}`);
      variants.add(`967${rest}`);
      variants.add(`0${rest}`);
      variants.add(rest);
    } else if (local.startsWith('05') && local.length === 10) {
      const rest = local.slice(1);
      variants.add(`+966${rest}`);
      variants.add(`966${rest}`);
      variants.add(`0${rest}`);
      variants.add(rest);
    } else if (local.startsWith('5') && local.length === 9) {
      variants.add(`+966${local}`);
      variants.add(`966${local}`);
      variants.add(`0${local}`);
    } else if (local.startsWith('07') && local.length === 10) {
      const rest = local.slice(1);
      variants.add(`+967${rest}`);
      variants.add(`967${rest}`);
      variants.add(`0${rest}`);
      variants.add(rest);
    } else if (local.startsWith('7') && local.length === 9) {
      variants.add(`+967${local}`);
      variants.add(`967${local}`);
      variants.add(`0${local}`);
    }

    return Array.from(variants).filter(Boolean);
  }

  async findByPhone(rawPhone: string): Promise<User | null> {
    const variants = this.buildPhoneVariants(rawPhone);
    if (variants.length === 0) return null;
    const emailVariants = variants
      .map((v) => v.replace(/^\+/, ''))
      .filter(Boolean)
      .map((v) => `${v}@abuyemen.app`);

    return this.prisma.user.findFirst({
      where: {
        OR: [
          { phone: { in: variants } },
          ...(emailVariants.length > 0 ? [{ email: { in: emailVariants } }] : []),
        ],
      },
      include: { roleData: true },
    });
  }

  async checkPhoneExists(rawPhone: string): Promise<boolean> {
    const user = await this.findByPhone(rawPhone);
    return !!user;
  }

  async createUser(data: Prisma.UserCreateInput & Record<string, any>): Promise<User> {
    const phoneVariants = data.phone ? this.buildPhoneVariants(String(data.phone)) : [];

    // Check if user already exists (matching any normalized phone format)
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email },
          ...(phoneVariants.length > 0 ? [{ phone: { in: phoneVariants } }] : []),
        ],
      },
    });

    if (existingUser) {
      const field = existingUser.email === data.email ? 'email' : 'phone';
      throw new ConflictException(`User with this ${field} already exists`);
    }

    // Whitelist valid Prisma User fields so extra client fields (e.g. gender, birthday, city) never cause a 500 error
    const safeData: Prisma.UserUncheckedCreateInput = {
      email: data.email,
      password: data.password,
      name: data.name,
      ...(data.phone ? { phone: String(data.phone) } : {}),
      ...(data.role ? { role: String(data.role) } : {}),
      ...(data.roleId ? { roleId: String(data.roleId) } : {}),
      ...(typeof data.isMoaqeb === 'boolean' ? { isMoaqeb: data.isMoaqeb } : {}),
    };

    try {
      return await this.prisma.user.create({
        data: safeData,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'User with this email or phone already exists',
          );
        }
      }
      throw error;
    }
  }

  async updateUser(params: {
    where: Prisma.UserWhereUniqueInput;
    data: Prisma.UserUpdateInput & Record<string, any>;
  }): Promise<User> {
    const { where, data } = params;
    const safeData: Prisma.UserUncheckedUpdateInput = {};
    if (data.email !== undefined) safeData.email = data.email;
    if (data.phone !== undefined && String(data.phone).trim() !== '') {
      safeData.phone = String(data.phone).trim();
    }
    if (data.password !== undefined && String(data.password).trim() !== '') {
      safeData.password = data.password;
    }
    if (data.name !== undefined) safeData.name = data.name;
    if (data.role !== undefined) safeData.role = data.role;
    if (data.roleId !== undefined) safeData.roleId = data.roleId;
    if (data.isMoaqeb !== undefined) safeData.isMoaqeb = data.isMoaqeb;

    return this.prisma.user.update({
      data: safeData,
      where,
    });
  }

  async login(email: string, password: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        roleData: true,
      },
    });

    if (user && user.password === password) {
      return user;
    }

    return null;
  }

  async deleteUser(where: Prisma.UserWhereUniqueInput): Promise<User> {
    return this.prisma.user.delete({
      where,
    });
  }
}
