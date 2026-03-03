import { API_URL } from './api';

export interface Place {
  id: string;
  placeId: string;
  ownerId?: string;
  name: string;
  address: string;
  location: string; // JSON string
  rating: number;
  userRatingCount: number;
  metadata: any;
  category?: string;
  lastUpdated: string;
  createdAt: string;
}

export interface NearbyPlace extends Place {
  distance: number; // km
}

export const placesService = {
  async addPlace(url: string, userId: string) {
    const response = await fetch(`${API_URL}/places`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, userId }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'فشل إضافة المكان');
    }
    return response.json();
  },

  async getAll(query?: string, category?: string) {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (category) params.append('category', category);
    
    const response = await fetch(`${API_URL}/places?${params.toString()}`);
    if (!response.ok) throw new Error('فشل جلب الأماكن');
    return response.json() as Promise<Place[]>;
  },

  async getCategories() {
    const response = await fetch(`${API_URL}/places/categories`);
    if (!response.ok) throw new Error('فشل جلب التصنيفات');
    return response.json() as Promise<string[]>;
  },

  async getMyPlaces(userId: string) {
    const response = await fetch(`${API_URL}/places/my?userId=${userId}`);
    if (!response.ok) throw new Error('فشل جلب أمكنتي');
    return response.json() as Promise<Place[]>;
  },

  async getOne(id: string) {
    const response = await fetch(`${API_URL}/places/${id}`);
    if (!response.ok) throw new Error('المكان غير موجود');
    return response.json() as Promise<Place>;
  },

  async remove(id: string, userId: string) {
    const response = await fetch(`${API_URL}/places/${id}?userId=${userId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('فشل حذف المكان');
    return response.json();
  },

  // Helper to get Google Photo URL via backend proxy
  getPhotoUrl(photoName: string, maxWidth = 800) {
    // Route through the backend proxy to keep API key secure
    return `${API_URL}/places/photo?name=${encodeURIComponent(photoName)}&maxWidth=${maxWidth}`;
  },

  async getNearby(lat: number, lng: number, radiusKm = 5) {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lng.toString(),
      radius: radiusKm.toString(),
    });
    const response = await fetch(`${API_URL}/places/nearby?${params.toString()}`);
    if (!response.ok) throw new Error('فشل جلب الأماكن القريبة');
    return response.json() as Promise<NearbyPlace[]>;
  }
};
