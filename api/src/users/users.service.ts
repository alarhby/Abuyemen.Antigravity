import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User } from '@prisma/client';

type UserWithoutPassword = Omit<User, 'password' | 'roleId'>;

interface CreateUserDto {
  email: string;
  phone: string;
  password: string;
  name: string;
  role?: string;
}

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateUserDto): Promise<User> {
    // Check if user already exists
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.email }, { phone: dto.phone }],
      },
    });

    if (existingUser) {
      throw new ConflictException(
        'User with this email or phone already exists',
      );
    }

    // Create user (password is just placeholder for OTP users)
    return this.prisma.user.create({
      data: {
        email: dto.email,
        phone: dto.phone,
        password: dto.password, // Store as-is since OTP handles auth
        name: dto.name,
        role: dto.role || 'USER',
      },
    });
  }

  async findAll(filters?: {
    role?: string;
    isMoaqeb?: boolean;
  }): Promise<UserWithoutPassword[]> {
    const where: any = {};
    if (filters?.role) where.role = filters.role;
    if (filters?.isMoaqeb !== undefined) where.isMoaqeb = filters.isMoaqeb;

    return this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        isMoaqeb: true,
      },
    });
  }

  async findByPhone(phone: string): Promise<UserWithoutPassword[]> {
    return this.prisma.user.findMany({
      where: { phone },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        isMoaqeb: true,
        password: false,
      },
    });
  }

  async findOne(id: string): Promise<UserWithoutPassword | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        isMoaqeb: true,
        password: false,
      },
    });
  }

  async update(id: string, data: any): Promise<UserWithoutPassword> {
    return this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        isMoaqeb: true,
        password: false,
      },
    });
  }
}
