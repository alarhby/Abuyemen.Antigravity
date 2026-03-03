import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Delete,
  Patch,
  Res,
} from '@nestjs/common';
import { PlacesService } from './places.service';
import type { Response } from 'express';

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

  @Get('photo')
  getPhoto(
    @Query('name') photoName: string,
    @Query('maxWidth') maxWidth: string,
    @Res() res: Response,
  ) {
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey || !photoName) {
      return res.status(400).json({ message: 'Missing photo name or API key' });
    }
    const width = parseInt(maxWidth) || 800;
    const googleUrl = `https://places.googleapis.com/v1/${photoName}/media?key=${apiKey}&maxWidthPx=${width}`;
    return res.redirect(googleUrl);
  }

  @Get()
  async findAll(
    @Query('query') query?: string,
    @Query('category') category?: string,
  ) {
    return this.placesService.findAll(query, category);
  }

  @Get('nearby')
  async findNearby(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
    @Query('radius') radius?: string,
  ) {
    return await this.placesService.findNearby(
      parseFloat(lat),
      parseFloat(lng),
      radius ? parseFloat(radius) : 5,
    );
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
