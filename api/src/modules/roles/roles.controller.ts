import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { ModuleAccess } from '../../common/decorators/module-access.decorator';
import { ModuleAccessGuard } from '../../common/guards/module-access.guard';

@UseGuards(ModuleAccessGuard)
@ModuleAccess('ROLES')
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  async findAll() {
    return this.rolesService.findAll();
  }

  @Post('seed')
  async seed() {
    await this.rolesService.seedRoles();
    return { message: 'Roles seeded successfully' };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  @Post()
  async create(@Body() data: any) {
    return this.rolesService.create(data);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: any) {
    return this.rolesService.update(id, data);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.rolesService.delete(id);
  }
}
