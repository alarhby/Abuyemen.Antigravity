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
@ModuleAccess('USERS')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('phone') phone?: string,
  ): Promise<User[]> {
    return this.usersService.findAll({
      skip: Number(skip) || 0,
      take: Number(take) || 20,
      where: phone ? { phone } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<User | null> {
    return this.usersService.findOne({ id });
  }

  @Post()
  async create(@Body() data: Prisma.UserCreateInput): Promise<User> {
    return this.usersService.createUser(data);
  }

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

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<User> {
    return this.usersService.deleteUser({ id });
  }
}
