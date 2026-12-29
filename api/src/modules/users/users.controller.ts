import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { User, Prisma } from '@prisma/client';
import { ModuleAccess } from '../../common/decorators/module-access.decorator';
import { ModuleAccessGuard } from '../../common/guards/module-access.guard';

@UseGuards(ModuleAccessGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('check-phone')
  async checkPhone(@Query('phone') phone?: string): Promise<{ exists: boolean }> {
    if (!phone || !phone.trim()) {
      return { exists: false };
    }
    const exists = await this.usersService.checkPhoneExists(phone);
    return { exists };
  }

  @ModuleAccess('USERS')
  @Get()
  async findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('phone') phone?: string,
  ): Promise<User[]> {
    if (phone) {
      const found = await this.usersService.findByPhone(phone);
      return found ? [found] : [];
    }
    return this.usersService.findAll({
      skip: Number(skip) || 0,
      take: Number(take) || 20,
      orderBy: { createdAt: 'desc' },
    });
  }

  @ModuleAccess('USERS')
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<User | null> {
    return this.usersService.findOne({ id });
  }

  @ModuleAccess('USERS')
  @Post()
  async create(@Body() data: Prisma.UserCreateInput): Promise<User> {
    return this.usersService.createUser(data);
  }

  @ModuleAccess('USERS')
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() data: Prisma.UserUpdateInput,
  ): Promise<User> {
    return this.usersService.updateUser({
      where: { id },
      data,
    });
  }

  @Post('login')
  async login(
    @Body() credentials: { email?: string; password?: string },
  ): Promise<User | null> {
    const { email, password } = credentials;

    if (email && password) {
      const user = await this.usersService.login(email, password);
      if (user) return user;
    }

    throw new UnauthorizedException('Invalid credentials');
  }

  @ModuleAccess('USERS')
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<User> {
    return this.usersService.deleteUser({ id });
  }
}
