import { API_URL } from './api';

export interface AdCategory {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string | null;
  color: string;
  order: number;
  isActive: boolean;
  _count?: { ads: number };
}

export interface AdImage {
  id: string;
  url: string;
  order: number;
}

export interface ClassifiedAd {
  id: string;
  userId: string;
  categoryId: string;
  title: string;
  description: string;
  price: number | null;
  currency: string;
  isNegotiable: boolean;
  city: string;
  district: string | null;
  contactPhone: string | null;
  contactWhatsApp: string | null;
  showPhone: boolean;
  showWhatsApp: boolean;
  status: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'SOLD' | 'EXPIRED' | 'HIDDEN';
  isFeatured: boolean;
  isPromoted: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  category: {
    id: string;
    nameAr: string;
    nameEn: string;
    icon: string | null;
  };
  user: {
    id: string;
    name: string;
    phone: string | null;
  };
  images: AdImage[];
  _count?: { favorites: number };
}

export interface CreateAdData {
  categoryId: string;
  title: string;
  description: string;
  price?: number;
  currency?: string;
  isNegotiable?: boolean;
  city: string;
  district?: string;
  contactPhone?: string;
  contactWhatsApp?: string;
  showPhone?: boolean;
  showWhatsApp?: boolean;
  images?: string[];
}

export interface AdsResponse {
  ads: ClassifiedAd[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const classifiedAdsService = {
  // Categories
  getCategories: async (): Promise<AdCategory[]> => {
    console.log('Fetching categories from:', `${API_URL}/classified-ads/categories`);
    try {
      const response = await fetch(`${API_URL}/classified-ads/categories`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } catch (e) {
      console.error('Fetch error in getCategories:', e);
      throw e;
    }
  },

  getCategoryById: async (id: string): Promise<AdCategory> => {
    const response = await fetch(`${API_URL}/classified-ads/categories/${id}`);
    if (!response.ok) throw new Error('Failed to fetch category');
    return response.json();
  },

  // Ads
  getAds: async (filters?: {
    categoryId?: string;
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    isFeatured?: boolean;
    page?: number;
    limit?: number;
  }): Promise<AdsResponse> => {
    const params = new URLSearchParams();
    if (filters?.categoryId) params.append('categoryId', filters.categoryId);
    if (filters?.city) params.append('city', filters.city);
    if (filters?.minPrice !== undefined) params.append('minPrice', filters.minPrice.toString());
    if (filters?.maxPrice !== undefined) params.append('maxPrice', filters.maxPrice.toString());
    if (filters?.search) params.append('search', filters.search);
    if (filters?.isFeatured) params.append('isFeatured', 'true');
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await fetch(`${API_URL}/classified-ads?${params}`);
    if (!response.ok) throw new Error('Failed to fetch ads');
    return response.json();
  },

  getAdById: async (id: string, incrementView = true): Promise<ClassifiedAd> => {
    const response = await fetch(`${API_URL}/classified-ads/${id}?incrementView=${incrementView}`);
    if (!response.ok) throw new Error('Failed to fetch ad');
    return response.json();
  },

  createAd: async (userId: string, data: CreateAdData): Promise<ClassifiedAd> => {
    console.log('Creating ad with userId:', userId);
    console.log('API_URL:', API_URL);
    const response = await fetch(`${API_URL}/classified-ads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': userId,
      },
      body: JSON.stringify(data),
    });
    console.log('Response status:', response.status);
    if (!response.ok) {
      let errorMessage = 'Failed to create ad';
      try {
        const error = await response.json();
        errorMessage = error.message || errorMessage;
      } catch (e) {
        errorMessage = `HTTP Error: ${response.status}`;
      }
      throw new Error(errorMessage);
    }
    return response.json();
  },

  updateAd: async (adId: string, userId: string, data: Partial<CreateAdData>): Promise<ClassifiedAd> => {
    const response = await fetch(`${API_URL}/classified-ads/${adId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': userId,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update ad');
    }
    return response.json();
  },

  deleteAd: async (adId: string, userId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/classified-ads/${adId}`, {
      method: 'DELETE',
      headers: {
        'X-User-Id': userId,
      },
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete ad');
    }
  },

  markAsSold: async (adId: string, userId: string): Promise<ClassifiedAd> => {
    const response = await fetch(`${API_URL}/classified-ads/${adId}/sold`, {
      method: 'PATCH',
      headers: {
        'X-User-Id': userId,
      },
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to mark as sold');
    }
    return response.json();
  },

  getMyAds: async (userId: string, status?: string, page = 1, limit = 20): Promise<AdsResponse> => {
    const params = new URLSearchParams();
    params.append('userId', userId);
    if (status) params.append('status', status);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    const response = await fetch(`${API_URL}/classified-ads/user/my-ads?${params}`, {
      headers: { 'X-User-Id': userId },
    });
    if (!response.ok) throw new Error('Failed to fetch my ads');
    return response.json();
  },

  // Favorites
  addToFavorites: async (adId: string, userId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/classified-ads/${adId}/favorite`, {
      method: 'POST',
      headers: { 'X-User-Id': userId },
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to add to favorites');
    }
  },

  removeFromFavorites: async (adId: string, userId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/classified-ads/${adId}/favorite`, {
      method: 'DELETE',
      headers: { 'X-User-Id': userId },
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to remove from favorites');
    }
  },

  getUserFavorites: async (userId: string): Promise<any[]> => {
    const response = await fetch(`${API_URL}/classified-ads/user/favorites`, {
      headers: { 'X-User-Id': userId },
    });
    if (!response.ok) throw new Error('Failed to fetch favorites');
    return response.json();
  },

  checkIsFavorite: async (adId: string, userId: string): Promise<boolean> => {
    const response = await fetch(`${API_URL}/classified-ads/${adId}/is-favorite?userId=${userId}`);
    if (!response.ok) return false;
    const data = await response.json();
    return data.isFavorite;
  },

  // Reports
  reportAd: async (adId: string, userId: string, reason: string, details?: string): Promise<void> => {
    const response = await fetch(`${API_URL}/classified-ads/${adId}/report`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': userId,
      },
      body: JSON.stringify({ reason, details }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to report ad');
    }
  },
};
