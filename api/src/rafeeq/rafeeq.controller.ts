import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { RafeeqService } from './rafeeq.service';

@Controller('rafeeq')
export class RafeeqController {
  constructor(private readonly rafeeqService: RafeeqService) {}

  // --- TRIPS ---
  @Post('trips')
  createTrip(@Body() body: any) {
    const { userId, ...data } = body;
    return this.rafeeqService.createTrip(userId, data);
  }

  @Get('trips')
  findAllTrips(@Query() query: any) {
    return this.rafeeqService.findAllTrips(query);
  }

  @Get('my-trips')
  getMyTrips(@Query('userId') userId: string) {
    return this.rafeeqService.getMyTrips(userId);
  }

  // --- VEHICLES ---
  @Post('vehicles')
  createVehicle(@Body() body: any) {
      const { userId, ...data } = body;
      return this.rafeeqService.createVehicle(userId, data);
  }

  @Get('vehicles')
  getMyVehicles(@Query('userId') userId: string) {
      return this.rafeeqService.getMyVehicles(userId);
  }

  // --- SHIPMENTS ---
  @Post('shipments')
  createShipment(@Body() body: any) {
      const { userId, ...data } = body;
      return this.rafeeqService.createShipment(userId, data);
  }

  @Get('shipments')
  findAllShipments(@Query() query: any) {
      return this.rafeeqService.findAllShipments(query);
  }

  @Get('my-shipments')
  getMyShipments(@Query('userId') userId: string) {
    return this.rafeeqService.getMyShipments(userId);
  }

  // --- OFFERS ---
  @Post('offers')
  createOffer(@Body() body: any) {
      const { driverId, shipmentId, ...data } = body;
      return this.rafeeqService.createOffer(driverId, shipmentId, data);
  }

  @Get('shipments/:id/offers')
  getOffers(@Param('id') id: string) {
      return this.rafeeqService.getOffersForShipment(id);
  }
}
