import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class PlacesService {
  private readonly googleApiKey = process.env.GOOGLE_PLACES_API_KEY;
  private readonly googleBaseUrl = 'https://places.googleapis.com/v1';

  constructor(private prisma: PrismaService) {}

  async addPlaceByUrl(url: string, ownerId: string) {
    if (!this.googleApiKey) {
      throw new Error('GOOGLE_PLACES_API_KEY is not configured');
    }

    // 1. Resolve URL if it's a short link
    let resolvedUrl = url;
    if (url.includes('maps.app.goo.gl')) {
      try {
        const response = await axios.head(url, { maxRedirects: 5 });
        resolvedUrl = (response.request as any).res.responseUrl || url;
      } catch (error: any) {
        console.error('URL resolution error:', error.message);
      }
    }

    // 2. Extract Name/Place ID if possible or use Text Search
    const nameMatch = resolvedUrl.match(/\/place\/([^/|@]+)/);
    const searchQuery = nameMatch
      ? decodeURIComponent(nameMatch[1].replace(/\+/g, ' '))
      : resolvedUrl;

    // 3. Search Google Places to get Place ID
    const searchResponse = await axios.post(
      `${this.googleBaseUrl}/places:searchText`,
      { textQuery: searchQuery },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': this.googleApiKey,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress',
        },
      },
    );

    const placeCandidate = searchResponse.data.places?.[0];
    if (!placeCandidate) {
      throw new NotFoundException('Could not find place on Google Maps');
    }

    const placeId = placeCandidate.id;

    // 4. Check for duplicates
    const existing = await this.prisma.businessCatalog.findUnique({
      where: { placeId },
    });

    if (existing) {
      throw new ConflictException('This place is already registered');
    }

    // 5. Fetch Full Details and Save
    return this.getAndSavePlaceDetails(placeId, ownerId);
  }

  async getAndSavePlaceDetails(placeId: string, ownerId?: string) {
    if (!this.googleApiKey) {
      throw new Error('GOOGLE_PLACES_API_KEY is not configured');
    }

    const response = await axios.get(
      `${this.googleBaseUrl}/places/${placeId}`,
      {
        headers: {
          'X-Goog-Api-Key': this.googleApiKey,
          'X-Goog-FieldMask':
            'id,displayName,formattedAddress,rating,userRatingCount,photos,reviews,location,currentOpeningHours,types',
        },
      },
    );

    const data = response.data;

    const allPhotos = data.photos || [];
    const processedPhotos = allPhotos.slice(0, 10).map((p: any) => ({
      name: p.name,
      author: p.authorAttributions?.[0]?.displayName,
    }));

    const metadata = {
      reviews: data.reviews,
      photos: processedPhotos,
      openingHours: data.currentOpeningHours,
      types: data.types,
    };

    return this.prisma.businessCatalog.upsert({
      where: { placeId },
      update: {
        name: data.displayName.text,
        address: data.formattedAddress,
        location: JSON.stringify(data.location),
        rating: data.rating,
        userRatingCount: data.userRatingCount,
        metadata: metadata as any,
        lastUpdated: new Date(),
        category: data.types?.[0],
      },
      create: {
        placeId,
        ownerId,
        name: data.displayName.text,
        address: data.formattedAddress,
        location: JSON.stringify(data.location),
        rating: data.rating,
        userRatingCount: data.userRatingCount,
        metadata: metadata as any,
        category: data.types?.[0],
      },
    });
  }

  async findAll(query?: string, category?: string) {
    return this.prisma.businessCatalog.findMany({
      where: {
        AND: [
          query ? {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { address: { contains: query, mode: 'insensitive' } },
            ]
          } : {},
          category ? { category } : {},
        ],
      },
      orderBy: { rating: 'desc' },
    });
  }

  async findMyPlaces(userId: string) {
    return this.prisma.businessCatalog.findMany({
      where: { ownerId: userId },
    });
  }

  async findOne(id: string) {
    const place = await this.prisma.businessCatalog.findUnique({
      where: { id },
    });
    if (!place) throw new NotFoundException('Place not found');

    // Check if cache is older than 24 hours
    const lastUpdated = new Date(place.lastUpdated);
    const now = new Date();
    const diff = (now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60);

    if (diff > 24) {
      try {
        return await this.getAndSavePlaceDetails(
          place.placeId,
          place.ownerId ?? undefined,
        );
      } catch (e: any) {
        console.error('Failed to update place cache:', e.message);
        return place;
      }
    }

    return place;
  }

  async remove(id: string, userId: string) {
    const place = await this.prisma.businessCatalog.findUnique({
      where: { id },
    });
    if (!place) throw new NotFoundException('Place not found');

    // Only owner can remove
    if (place.ownerId !== userId) {
      throw new Error('Not authorized to remove this place');
    }

    return this.prisma.businessCatalog.delete({ where: { id } });
  }

  async adminFindAll() {
    return this.prisma.businessCatalog.findMany({
      include: { owner: { select: { name: true, phone: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCategories() {
    const categories = await this.prisma.businessCatalog.findMany({
      select: { category: true },
      distinct: ['category'],
      where: { category: { not: null } },
    });
    return categories.map((c) => c.category);
  }
}
