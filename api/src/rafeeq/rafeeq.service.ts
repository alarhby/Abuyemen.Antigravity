import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RafeeqService {
  constructor(private prisma: PrismaService) {}

  // --- TRIPS ---
  async createTrip(userId: string, data: any) {
    try {
      return await this.prisma.rafeeqTrip.create({
        data: {
          driverId: userId,
          fromCountry: data.fromCountry,
          fromCity: data.fromCity,
          toCountry: data.toCountry,
          toCity: data.toCity,
          date: new Date(data.date),
          time: data.time,
          price: Number(data.price),
          currency: data.currency || 'SAR',
          seatsAvailable: Number(data.seatsAvailable),
          notes: data.notes,
          vehicleId: data.vehicleId, // precise linking
        }
      });
    } catch (error) {
      console.error('Error creating rafeeq trip:', error);
      throw error;
    }
  }

  async findAllTrips(query: any) {
    const where: any = { status: 'ACTIVE' };
    
    if (query.fromCity) where.fromCity = { contains: query.fromCity, mode: 'insensitive' };
    if (query.toCity) where.toCity = { contains: query.toCity, mode: 'insensitive' };
    if (query.date) {
        // Simple date matching or range? For now exact or >=
        where.date = { gte: new Date(query.date) };
    }

    return this.prisma.rafeeqTrip.findMany({
      where,
      include: { 
        driver: { select: { id: true, name: true, phone: true } }, // Minimal user info
        vehicle: true 
      },
      orderBy: { date: 'asc' }
    });
  }

  async getMyTrips(driverId: string) {
    return this.prisma.rafeeqTrip.findMany({
      where: { driverId },
      include: { bookings: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  // --- VEHICLES ---
  async createVehicle(userId: string, data: any) {
    return this.prisma.rafeeqVehicle.create({
      data: {
        driverId: userId,
        make: data.make,
        model: data.model,
        year: data.year,
        plateNumber: data.plateNumber,
        photos: data.photos || {},
        documents: data.documents || {},
      }
    });
  }

  async getMyVehicles(userId: string) {
      return this.prisma.rafeeqVehicle.findMany({
          where: { driverId: userId }
      });
  }

  // --- SHIPMENTS ---
  async createShipment(userId: string, data: any) {
    return this.prisma.rafeeqShipment.create({
      data: {
        userId,
        title: data.title,
        type: data.type,
        weight: Number(data.weight),
        quantity: Number(data.quantity),
        fromCountry: data.fromCountry,
        fromCity: data.fromCity,
        toCountry: data.toCountry,
        toCity: data.toCity,
        recipientName: data.recipientName,
        recipientPhone: data.recipientPhone,
        recipientAddress: data.recipientAddress,
        date: new Date(data.date),
        description: data.description,
        images: data.images || [],
        senderAddress: data.senderAddress,
      }
    });
  }

  async findAllShipments(query: any) {
      const where: any = { status: 'PENDING' };
      if (query.fromCity) where.fromCity = { contains: query.fromCity, mode: 'insensitive' };
      if (query.toCity) where.toCity = { contains: query.toCity, mode: 'insensitive' };

      return this.prisma.rafeeqShipment.findMany({
          where,
          include: { 
              user: { select: { id: true, name: true } },
              offers: true
          },
          orderBy: { createdAt: 'desc' }
      });
  }

  async getMyShipments(userId: string) {
      return this.prisma.rafeeqShipment.findMany({
          where: { userId },
          include: { offers: true },
          orderBy: { createdAt: 'desc' }
      });
  }

  // --- OFFERS ---
  async createOffer(driverId: string, shipmentId: string, data: any) {
      return this.prisma.rafeeqOffer.create({
          data: {
              driverId,
              shipmentId,
              price: Number(data.price),
              currency: data.currency || 'SAR',
              status: 'PENDING'
          }
      });
  }

  async getOffersForShipment(shipmentId: string) {
      return this.prisma.rafeeqOffer.findMany({
          where: { shipmentId },
          include: { driver: { select: { id: true, name: true, phone: true } } }
      });
  }
}
