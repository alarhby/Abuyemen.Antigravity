import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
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
        const response = await axios.get(url, {
          maxRedirects: 5,
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
        });
        resolvedUrl = (response.request as any).res.responseUrl || url;
      } catch (error: any) {
        console.error('URL resolution error:', error.message);
        // If resolution fails, we'll try to use the original URL in searchText,
        // but it's unlikely to work. Still better than crashing.
      }
    }

    // 2. Extract Name/Place ID if possible or use Text Search
    const nameMatch = resolvedUrl.match(/\/place\/([^/|@]+)/);
    const searchQuery = nameMatch
      ? decodeURIComponent(nameMatch[1].replace(/\+/g, ' '))
      : resolvedUrl;

    // 3. Search Google Places to get Place ID
    try {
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
        throw new NotFoundException(
          'Could not find place on Google Maps. Please try using a direct link or search by name.',
        );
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
      return await this.getAndSavePlaceDetails(placeId, ownerId);
    } catch (error: any) {
      if (
        error.response?.data?.error?.message?.includes('disabled') ||
        error.response?.data?.error?.status === 'PERMISSION_DENIED'
      ) {
        console.error(
          'Google Places API (New) is not enabled for this project.',
        );
        throw new BadRequestException(
          'Google Places API (New) is not enabled in your Google Cloud Console. Please enable it to use this feature.',
        );
      }
      if (
        error instanceof ConflictException ||
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      console.error(
        'Places Search Error:',
        error.response?.data || error.message,
      );
      throw new InternalServerErrorException(
        'فشل جلب بيانات المكان من جوجل: ' +
          (error.response?.data?.error?.message || error.message),
      );
    }
  }

  async getAndSavePlaceDetails(placeId: string, ownerId?: string) {
    if (!this.googleApiKey) {
      throw new Error('GOOGLE_PLACES_API_KEY is not configured');
    }

    try {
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
        author: p.authorAttributions?.[0]?.displayName || 'Google User',
      }));

      const metadata = {
        reviews: data.reviews || [],
        photos: processedPhotos,
        openingHours: data.currentOpeningHours,
        types: data.types || [],
      };

      const name = data.displayName?.text || 'Unknown Place';
      const address = data.formattedAddress || 'No address provided';

      return await this.prisma.businessCatalog.upsert({
        where: { placeId },
        update: {
          name,
          address,
          location: data.location ? JSON.stringify(data.location) : null,
          rating: data.rating || 0,
          userRatingCount: data.userRatingCount || 0,
          metadata: metadata as any,
          lastUpdated: new Date(),
          category: data.types?.[0] || 'Business',
        },
        create: {
          placeId,
          ownerId,
          name,
          address,
          location: data.location ? JSON.stringify(data.location) : null,
          rating: data.rating || 0,
          userRatingCount: data.userRatingCount || 0,
          metadata: metadata as any,
          category: data.types?.[0] || 'Business',
        },
      });
    } catch (error: any) {
      console.error(
        'Get Details Error:',
        error.response?.data || error.message,
      );
      throw new InternalServerErrorException(
        'فشل جلب تفاصيل المكان: ' +
          (error.response?.data?.error?.message || error.message),
      );
    }
  }

  async findAll(query?: string, category?: string) {
    return this.prisma.businessCatalog.findMany({
      where: {
        AND: [
          query
            ? {
                OR: [
                  { name: { contains: query, mode: 'insensitive' } },
                  { address: { contains: query, mode: 'insensitive' } },
                ],
              }
            : {},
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

  // ==================== ADMIN METHODS ====================

  async adminGetStats() {
    const [total, categories, recentCount] = await Promise.all([
      this.prisma.businessCatalog.count(),
      this.prisma.businessCatalog.groupBy({
        by: ['category'],
        _count: true,
        where: { category: { not: null } },
      }),
      this.prisma.businessCatalog.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // last 7 days
          },
        },
      }),
    ]);

    return {
      totalPlaces: total,
      recentPlaces: recentCount,
      categoriesBreakdown: categories.map((c) => ({
        category: c.category,
        count: c._count,
      })),
    };
  }

  async adminUpdate(id: string, data: any) {
    const place = await this.prisma.businessCatalog.findUnique({
      where: { id },
    });
    if (!place) throw new NotFoundException('Place not found');

    return this.prisma.businessCatalog.update({
      where: { id },
      data: {
        name: data.name ?? place.name,
        address: data.address ?? place.address,
        category: data.category ?? place.category,
        rating: data.rating ?? place.rating,
      },
    });
  }

  async adminToggleStatus(id: string, isActive: boolean) {
    const place = await this.prisma.businessCatalog.findUnique({
      where: { id },
    });
    if (!place) throw new NotFoundException('Place not found');

    // We'll use the metadata field to store isActive since there's no column
    const currentMeta = (place.metadata as any) || {};
    return this.prisma.businessCatalog.update({
      where: { id },
      data: {
        metadata: { ...currentMeta, isActive } as any,
      },
    });
  }

  async adminRefreshPlace(id: string) {
    const place = await this.prisma.businessCatalog.findUnique({
      where: { id },
    });
    if (!place) throw new NotFoundException('Place not found');

    try {
      return await this.getAndSavePlaceDetails(
        place.placeId,
        place.ownerId ?? undefined,
      );
    } catch (e: any) {
      throw new Error(`Failed to refresh place: ${e.message}`);
    }
  }

  async adminRemove(id: string) {
    const place = await this.prisma.businessCatalog.findUnique({
      where: { id },
    });
    if (!place) throw new NotFoundException('Place not found');

    return this.prisma.businessCatalog.delete({ where: { id } });
  }
}

