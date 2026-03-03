import { Controller, Get, Post, Body, Param, Query, Delete, Req, UseGuards } from '@nestjs/common';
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

  @Get('admin/all')
  async adminFindAll() {
    return this.placesService.adminFindAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.placesService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Query('userId') userId: string) {
    return this.placesService.remove(id, userId);
  }
}
