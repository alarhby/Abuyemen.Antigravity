import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Patch,
} from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Body() createUserDto: any) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  async findAll(
    @Query('phone') phone?: string,
    @Query('role') role?: string,
    @Query('isMoaqeb') isMoaqeb?: string,
  ) {
    if (phone) {
      return this.usersService.findByPhone(phone);
    }
    return this.usersService.findAll({
      role,
      isMoaqeb:
        isMoaqeb === 'true' ? true : isMoaqeb === 'false' ? false : undefined,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateData: any) {
    return this.usersService.update(id, updateData);
  }
}
