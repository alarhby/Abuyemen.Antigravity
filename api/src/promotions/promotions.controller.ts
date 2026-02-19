import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { PromotionsService } from './promotions.service';

@Controller('promotions')
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  @Get()
  findAll() {
    return this.promotionsService.findAll();
  }

  @Get('admin')
  findAllAdmin() {
    return this.promotionsService.findAllAdmin();
  }

  @Post()
  create(@Body() data: any) {
    return this.promotionsService.create(data);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.promotionsService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.promotionsService.delete(id);
  }
}
