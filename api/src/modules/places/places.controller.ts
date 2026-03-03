import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Delete,
  Patch,
} from '@nestjs/common';
import { PlacesService } from './places.service';

@Controller('places')
export class PlacesController {
  constructor(private readonly placesService: PlacesService) {}

  @Post()
  async create(@Body('url') url: string, @Body('userId') userId: string) {
    return this.placesService.addPlaceByUrl(url, userId);
  }

  @Get('categories')
  async getCategories() {
    return this.placesService.getCategories();
  }

  @Get()
  async findAll(
    @Query('query') query?: string,
    @Query('category') category?: string,
  ) {
    return this.placesService.findAll(query, category);
  }

  @Get('my')
  async findMyPlaces(@Query('userId') userId: string) {
    return this.placesService.findMyPlaces(userId);
  }

  // ===== ADMIN ENDPOINTS =====

  @Get('admin/all')
  async adminFindAll() {
    return this.placesService.adminFindAll();
  }

  @Get('admin/stats')
  async adminStats() {
    return this.placesService.adminGetStats();
  }

  @Patch('admin/:id')
  async adminUpdate(@Param('id') id: string, @Body() data: any) {
    return this.placesService.adminUpdate(id, data);
  }

  @Patch('admin/:id/status')
  async adminToggleStatus(
    @Param('id') id: string,
    @Body('isActive') isActive: boolean,
  ) {
    return this.placesService.adminToggleStatus(id, isActive);
  }

  @Patch('admin/:id/refresh')
  async adminRefreshPlace(@Param('id') id: string) {
    return this.placesService.adminRefreshPlace(id);
  }

  @Delete('admin/:id')
  async adminRemove(@Param('id') id: string) {
    return this.placesService.adminRemove(id);
  }

  // ===== PUBLIC ENDPOINTS =====

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.placesService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Query('userId') userId: string) {
    return this.placesService.remove(id, userId);
  }
}
