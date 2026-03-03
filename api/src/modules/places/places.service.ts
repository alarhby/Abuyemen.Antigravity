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

  // Google Place types are always in English — translate to Arabic for display
  private readonly categoryTranslations: Record<string, string> = {
    restaurant: 'مطعم',
    cafe: 'مقهى',
    bakery: 'مخبز',
    hotel: 'فندق',
    hospital: 'مستشفى',
    pharmacy: 'صيدلية',
    school: 'مدرسة',
    university: 'جامعة',
    mosque: 'مسجد',
    church: 'كنيسة',
    bank: 'بنك',
    atm: 'صراف آلي',
    gas_station: 'محطة وقود',
    grocery_store: 'بقالة',
    supermarket: 'سوبرماركت',
    shopping_mall: 'مركز تسوق',
    clothing_store: 'محل ملابس',
    electronics_store: 'محل إلكترونيات',
    furniture_store: 'محل أثاث',
    hardware_store: 'محل أدوات',
    jewelry_store: 'محل مجوهرات',
    shoe_store: 'محل أحذية',
    book_store: 'مكتبة',
    beauty_salon: 'صالون تجميل',
    hair_care: 'صالون حلاقة',
    spa: 'منتجع صحي',
    gym: 'نادي رياضي',
    park: 'حديقة',
    zoo: 'حديقة حيوانات',
    museum: 'متحف',
    library: 'مكتبة عامة',
    movie_theater: 'سينما',
    stadium: 'ملعب',
    car_dealer: 'معرض سيارات',
    car_repair: 'ورشة سيارات',
    car_wash: 'مغسلة سيارات',
    parking: 'موقف سيارات',
    dentist: 'طبيب أسنان',
    doctor: 'طبيب',
    veterinary_care: 'عيادة بيطرية',
    laundry: 'مغسلة ملابس',
    lodging: 'سكن',
    meal_delivery: 'توصيل طعام',
    meal_takeaway: 'وجبات سريعة',
    night_club: 'نادي ليلي',
    post_office: 'مكتب بريد',
    real_estate_agency: 'مكتب عقارات',
    travel_agency: 'وكالة سفر',
    insurance_agency: 'شركة تأمين',
    lawyer: 'محامي',
    accounting: 'محاسب',
    point_of_interest: 'معلم',
    establishment: 'منشأة',
    store: 'متجر',
    food: 'مطعم',
    health: 'صحة',
    finance: 'مالية',
  };

  constructor(private prisma: PrismaService) {}

  private translateCategory(type: string): string {
    return this.categoryTranslations[type] || type;
  }

  /**
   * Generate a short AI summary about the place using Google Gemini API.
   * Combines the place description, category, rating, and user reviews.
   */
  private async generateAiSummary(
    name: string,
    category: string,
    rating: number,
    reviewCount: number,
    reviews: any[],
    types: string[],
    address: string,
  ): Promise<string> {
    try {
      if (!this.googleApiKey) return '';

      // Collect review texts (max 5 for context)
      const reviewTexts = reviews
        .slice(0, 5)
        .map((r: any) => r.text?.text || r.originalText?.text || '')
        .filter((t: string) => t.length > 10)
        .join('\n- ');

      const typesStr = types.slice(0, 5).join('، ');

      const prompt = `أنت مساعد ذكي متخصص في تلخيص الأماكن والأنشطة التجارية.
أكتب ملخصاً مختصراً وجذاباً عن هذا المكان باللغة العربية (جملتان إلى 3 جمل فقط).
لا تذكر التقييم بالأرقام. لا تكتب عنوان. فقط ملخص وصفي.

اسم المكان: ${name}
التصنيف: ${category}
الأنواع: ${typesStr}
الموقع: ${address}
عدد التقييمات: ${reviewCount}
${reviewTexts ? `أبرز تعليقات الزوار:
- ${reviewTexts}` : ''}

الملخص:`;

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.googleApiKey}`;

      const geminiResponse = await axios.post(geminiUrl, {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 150,
          temperature: 0.7,
        },
      });

      const summary =
        geminiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return summary.trim();
    } catch (error: any) {
      console.warn(
        'AI Summary generation failed (non-critical):',
        error?.response?.data?.error?.message || error.message,
      );
      return '';
    }
  }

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
        { textQuery: searchQuery, languageCode: 'ar' },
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
          params: {
            languageCode: 'ar',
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
        types: (data.types || []).map((t: string) => this.translateCategory(t)),
        aiSummary: '', // will be filled below
      };

      const name = data.displayName?.text || 'مكان غير معروف';
      const address = data.formattedAddress || 'لا يوجد عنوان';
      const category = this.translateCategory(data.types?.[0] || 'Business');

      // Generate AI summary (non-blocking, won't fail the whole operation)
      const aiSummary = await this.generateAiSummary(
        name,
        category,
        data.rating || 0,
        data.userRatingCount || 0,
        data.reviews || [],
        (data.types || []).map((t: string) => this.translateCategory(t)),
        address,
      );
      metadata.aiSummary = aiSummary;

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
          category,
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
          category,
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

  /**
   * Find places near user's location using Haversine distance formula.
   * @param lat User latitude
   * @param lng User longitude
   * @param radiusKm Search radius in kilometers (default 5)
   */
  async findNearby(lat: number, lng: number, radiusKm = 5) {
    if (isNaN(lat) || isNaN(lng)) {
      return [];
    }

    // Fetch all places that have location data
    const allPlaces = await this.prisma.businessCatalog.findMany({
      where: {
        location: { not: null },
      },
    });

    // Calculate distance and filter by radius
    const placesWithDistance = allPlaces
      .map((place) => {
        try {
          const loc = JSON.parse(place.location || '{}');
          const placeLat = loc.latitude;
          const placeLng = loc.longitude;
          if (!placeLat || !placeLng) return null;

          const distance = this.haversineDistance(lat, lng, placeLat, placeLng);
          return { ...place, distance: Math.round(distance * 10) / 10 };
        } catch {
          return null;
        }
      })
      .filter(
        (p): p is NonNullable<typeof p> => p !== null && p.distance <= radiusKm,
      )
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 20);

    return placesWithDistance;
  }

  /**
   * Haversine formula to calculate distance between two lat/lng points in km.
   */
  private haversineDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Earth radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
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
