const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const ADMIN_USER_ID = process.env.NEXT_PUBLIC_ADMIN_USER_ID;

// Export API_URL for use in components
export const API_URL = API_BASE_URL;

// Shein API endpoints (using the same base URL)
const SHEIN_API_URL = API_BASE_URL;

export interface DashboardStats {
  totalUsers: number;
  totalContent: number;
  totalListings: number;
  totalTrips: number;
  activeDrivers: number;
  totalBusinesses: number;
  recentActivity: number;
  growthRate: number;
  totalPromotions?: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  roleId?: string;
  roleData?: Role;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  modules?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Content {
  id: string;
  type: string;
  title: string;
  source?: string;
  createdAt: string;
}

export interface Listing {
  id: string;
  type: string;
  title: string;
  status: string;
  price?: number;
  createdAt: string;
}

export interface Trip {
  id: string;
  origin: string;
  destination: string;
  status: string;
  departureTime: string;
  availableSeats: number;
  pricePerSeat: number;
}

export interface NewsSource {
  id: string;
  name: string;
  url: string;
  logoUrl?: string;
  category: string;
  type: string;
  contentXPath?: string;
  isActive: boolean;
  lastFetch?: string;
  fetchStatus?: string;
  lastFetchLog?: string;
  errorCount: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    items: number;
  };
}

export interface Promotion {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  link: string;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

// Simple cache implementation
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class ApiService {
  private cache = new Map<string, CacheEntry<any>>();
  private pendingRequests = new Map<string, Promise<any>>();
  private readonly CACHE_TTL = 30000; // 30 seconds

  private getCacheKey(endpoint: string): string {
    return endpoint;
  }

  private getFromCache<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    const now = Date.now();
    if (now - entry.timestamp > this.CACHE_TTL) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data as T;
  }

  private setCache<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  private getAuthUserId(): string | null {
    if (typeof window !== 'undefined') {
      const storedId = localStorage.getItem('admin_user_id');
      if (storedId) return storedId;
    }
    return ADMIN_USER_ID || null;
  }

  public clearCache(pattern?: string): void {
    if (pattern) {
      const keys = Array.from(this.cache.keys());
      keys.forEach(key => {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      });
    } else {
      this.cache.clear();
    }
  }

  private async fetchApi(endpoint: string, options?: RequestInit, retries = 2, useCache = true): Promise<any> {
    const cacheKey = this.getCacheKey(endpoint);
    
    // Check cache for GET requests
    if ((!options || options.method === 'GET' || !options.method) && useCache) {
      const cached = this.getFromCache(cacheKey);
      if (cached !== null) {
        return cached;
      }
      
      // Check if there's already a pending request for this endpoint
      const pending = this.pendingRequests.get(cacheKey);
      if (pending) {
        return pending;
      }
    }

    const fetchPromise = (async () => {
      try {
        const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
        const authUserId = this.getAuthUserId();
        const response = await fetch(url, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...(authUserId ? { 'X-User-Id': authUserId } : {}),
            ...(options?.headers || {}),
          },
        });

        if (!response.ok) {
          const errorMsg = `API Error: ${response.status} ${response.statusText}`;
          console.error(`Request to ${endpoint} failed with status ${response.status}`, response);
          
          if (response.status === 403) {
            throw new Error(`Forbidden: You don't have permission to perform this action. Check NEXT_PUBLIC_ADMIN_USER_ID.`);
          }
          
          throw new Error(errorMsg);
        }

        const data = await response.json();
        
        // Cache successful GET requests
        if ((!options || options.method === 'GET' || !options.method) && useCache) {
          this.setCache(cacheKey, data);
        }
        
        return data;
      } catch (error: any) {
        // Retry on network errors
        if (retries > 0) {
          console.warn(`Network error, retrying... (${retries} left)`, error);
          await new Promise(resolve => setTimeout(resolve, 1000));
          return this.fetchApi(endpoint, options, retries - 1, useCache);
        }
        throw error;
      } finally {
        this.pendingRequests.delete(cacheKey);
      }
    })();

    // Store pending request
    if ((!options || options.method === 'GET' || !options.method) && useCache) {
      this.pendingRequests.set(cacheKey, fetchPromise);
    }

    return fetchPromise;
  }

  async login(email: string, password: string): Promise<User> {
    const user: User = await this.fetchApi('/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (user && user.id && typeof window !== 'undefined') {
      localStorage.setItem('admin_user_id', user.id);
      localStorage.setItem('admin_user', JSON.stringify(user));
      this.clearCache();
    }

    return user;
  }

  async logout(): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_user_id');
      localStorage.removeItem('admin_user');
      this.clearCache();
    }
  }

  async getDashboardStats(): Promise<DashboardStats> {
    try {
      return await this.fetchApi('/stats/dashboard');
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      // Return zeros if API fails
      return {
        totalUsers: 0,
        totalContent: 0,
        totalListings: 0,
        totalTrips: 0,
        activeDrivers: 0,
        totalBusinesses: 0,
        recentActivity: 0,
        growthRate: 0,
      };
    }
  }

  // Shein Admin Endpoints
  async getSheinOrders(status?: string): Promise<any[]> {
    const query = status && status !== 'ALL' ? `?status=${status}` : '';
    try {
      return await this.fetchApi(`/shein/admin/orders${query}`);
    } catch (error) {
      console.error('Failed to fetch shein orders:', error);
      return [];
    }
  }

  async updateSheinOrderPrice(id: string, data: { totalPrice: number; appFee: number; shippingFee: number; currency?: string }): Promise<any> {
    return this.fetchApi(`/shein/admin/orders/${id}/price`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async updateSheinOrderStatus(id: string, status: string): Promise<any> {
    return this.fetchApi(`/shein/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async updateSheinShippingDetails(id: string, details: any): Promise<any> {
    return this.fetchApi(`/shein/admin/orders/${id}/shipping`, {
      method: 'PATCH',
      body: JSON.stringify(details),
    });
  }

  async getSheinStatuses(): Promise<any[]> {
    try {
      return await this.fetchApi('/shein/admin/statuses');
    } catch (error) {
      console.error('Failed to fetch shein statuses:', error);
      return [];
    }
  }

  async createSheinStatus(data: any): Promise<any> {
    return this.fetchApi('/shein/admin/statuses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateSheinStatus(id: string, data: any): Promise<any> {
    return this.fetchApi(`/shein/admin/statuses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteSheinStatus(id: string): Promise<any> {
    return this.fetchApi(`/shein/admin/statuses/${id}`, {
      method: 'DELETE',
    });
  }

  async getUsers(limit = 10): Promise<User[]> {
    try {
      return await this.fetchApi(`/users?limit=${limit}`);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      return [];
    }
  }

  async getUser(id: string): Promise<User | null> {
    try {
      return await this.fetchApi(`/users/${id}`);
    } catch (error) {
      console.error(`Failed to fetch user ${id}:`, error);
      return null;
    }
  }

  async createUser(data: Partial<User>): Promise<User> {
    return this.fetchApi('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    return this.fetchApi(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id: string): Promise<User> {
    return this.fetchApi(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  async getRoles(): Promise<Role[]> {
    try {
      return await this.fetchApi('/roles');
    } catch (error) {
      console.error('Failed to fetch roles:', error);
      return [];
    }
  }

  async createRole(data: Partial<Role>): Promise<Role> {
    return this.fetchApi('/roles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRole(id: string, data: Partial<Role>): Promise<Role> {
    return this.fetchApi(`/roles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteRole(id: string): Promise<Role> {
    return this.fetchApi(`/roles/${id}`, {
      method: 'DELETE',
    });
  }

  async getContent(limit = 10): Promise<Content[]> {
    try {
      return await this.fetchApi(`/content?limit=${limit}`);
    } catch (error) {
      console.error('Failed to fetch content:', error);
      return [];
    }
  }

  async getListings(limit = 10): Promise<Listing[]> {
    try {
      return await this.fetchApi(`/listings?limit=${limit}`);
    } catch (error) {
      console.error('Failed to fetch listings:', error);
      return [];
    }
  }

  async getTrips(limit = 10): Promise<Trip[]> {
    try {
      return await this.fetchApi(`/trips?limit=${limit}`);
    } catch (error) {
      console.error('Failed to fetch trips:', error);
      return [];
    }
  }

  // News Sources
  async getNewsSources(): Promise<NewsSource[]> {
    try {
      return await this.fetchApi('/sources');
    } catch (error) {
      console.error('Failed to fetch news sources:', error);
      return [];
    }
  }

  async createNewsSource(data: Partial<NewsSource>): Promise<NewsSource> {
    return this.fetchApi('/sources', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateNewsSource(id: string, data: Partial<NewsSource>): Promise<NewsSource> {
    return this.fetchApi(`/sources/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteNewsSource(id: string): Promise<NewsSource> {
    return this.fetchApi(`/sources/${id}`, {
      method: 'DELETE',
    });
  }

  async fetchNewsFromSource(id: string): Promise<any> {
    return this.fetchApi(`/sources/${id}/fetch`, {
      method: 'POST',
    });
  }

  async toggleSourceActive(id: string, isActive: boolean): Promise<NewsSource> {
    return this.updateNewsSource(id, { isActive });
  }

  async cleanNewsFromSource(id: string): Promise<any> {
    return this.fetchApi(`/sources/${id}/news`, {
      method: 'DELETE',
    });
  }

  async fetchAllNewsSources(): Promise<any> {
    return this.fetchApi('/sources/fetch-all', {
      method: 'POST',
    });
  }

  async clearAllNews(): Promise<any> {
    return this.fetchApi('/sources/news/all', {
      method: 'DELETE',
    });
  }

  async deleteNewsItem(id: string): Promise<any> {
    return this.fetchApi(`/news/${id}`, {
      method: 'DELETE',
    });
  }

  async updateNewsItem(id: string, data: any): Promise<any> {
    return this.fetchApi(`/news/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async toggleNewsVisibility(id: string, isHidden: boolean): Promise<any> {
    return this.fetchApi(`/news/${id}/visibility`, {
      method: 'PATCH',
      body: JSON.stringify({ isHidden }),
    });
  }

  async findDuplicateNews(): Promise<any> {
    return this.fetchApi('/news/duplicates');
  }

  async batchDeleteNews(ids: string[]): Promise<any> {
    return this.fetchApi('/news/batch/delete', {
      method: 'DELETE',
      body: JSON.stringify({ ids }),
    });
  }

  // ==================== CLASSIFIED ADS ====================

  async getClassifiedAdsStats(): Promise<any> {
    try {
      return await this.fetchApi('/classified-ads/admin/stats');
    } catch (error) {
      console.error('Failed to fetch classified ads stats:', error);
      return { total: 0, pending: 0, active: 0, sold: 0 };
    }
  }

  async getClassifiedAdsForAdmin(status?: string): Promise<any> {
    const query = status && status !== 'ALL' ? `?status=${status}` : '';
    try {
      return await this.fetchApi(`/classified-ads/admin/all${query}`);
    } catch (error) {
      console.error('Failed to fetch classified ads:', error);
      return { ads: [] };
    }
  }

  async moderateClassifiedAd(id: string, action: 'approve' | 'reject' | 'hide'): Promise<any> {
    return this.fetchApi(`/classified-ads/admin/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    });
  }

  async featureClassifiedAd(id: string, isFeatured: boolean): Promise<any> {
    return this.fetchApi(`/classified-ads/admin/${id}/feature`, {
      method: 'PATCH',
      body: JSON.stringify({ isFeatured }),
    });
  }

  async deleteClassifiedAd(id: string): Promise<any> {
    return this.fetchApi(`/classified-ads/admin/${id}`, {
      method: 'DELETE',
    });
  }

  async seedClassifiedAdsCategories(): Promise<any> {
    return this.fetchApi('/classified-ads/admin/seed-categories', {
      method: 'POST',
    });
  }

  // Classified Ads Categories
  async getClassifiedAdsCategories(includeInactive = false): Promise<any[]> {
    try {
      return await this.fetchApi(`/classified-ads/categories?includeInactive=${includeInactive}`);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      return [];
    }
  }

  async createClassifiedAdCategory(data: any): Promise<any> {
    return this.fetchApi('/classified-ads/admin/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateClassifiedAdCategory(id: string, data: any): Promise<any> {
    return this.fetchApi(`/classified-ads/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteClassifiedAdCategory(id: string): Promise<any> {
    return this.fetchApi(`/classified-ads/admin/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== SANDRYLA MARKET ====================

  async getSandrylaAdminProducts(): Promise<any[]> {
    try {
      return await this.fetchApi('/sandryla/admin/products');
    } catch (error) {
      console.error('Failed to fetch sandryla products:', error);
      return [];
    }
  }

  async getSandrylaAdminProductsPaginated(params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    marketType?: string;
  }): Promise<{ items: any[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      const qs = new URLSearchParams();
      qs.set('page', String(params.page || 1));
      qs.set('limit', String(params.limit || 25));
      if (params.search?.trim()) qs.set('search', params.search.trim());
      if (params.category && params.category !== 'all') qs.set('category', params.category);
      if (params.marketType && params.marketType !== 'all') qs.set('marketType', params.marketType);
      return await this.fetchApi(`/sandryla/admin/products?${qs.toString()}`);
    } catch (error) {
      console.error('Failed to fetch paginated sandryla products:', error);
      return { items: [], total: 0, page: 1, limit: 25, totalPages: 1 };
    }
  }

  async createSandrylaProduct(data: any): Promise<any> {
    return this.fetchApi('/sandryla/admin/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateSandrylaProduct(id: string, data: any): Promise<any> {
    return this.fetchApi(`/sandryla/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteSandrylaProduct(id: string): Promise<any> {
    return this.fetchApi(`/sandryla/admin/products/${id}`, {
      method: 'DELETE',
    });
  }

  async getSandrylaAdminOrders(): Promise<any[]> {
    try {
      return await this.fetchApi('/sandryla/admin/orders');
    } catch (error) {
      console.error('Failed to fetch sandryla orders:', error);
      return [];
    }
  }

  async updateSandrylaOrderStatus(id: string, status: string): Promise<any> {
    return this.fetchApi(`/sandryla/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async getSandrylaAdminSettings(): Promise<any> {
    try {
      return await this.fetchApi('/sandryla/settings');
    } catch (error) {
      console.error('Failed to fetch sandryla settings:', error);
      return null;
    }
  }

  async updateSandrylaAdminSettings(data: any): Promise<any> {
    return this.fetchApi('/sandryla/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getSandrylaCategories(): Promise<any[]> {
    try {
      return await this.fetchApi('/sandryla/categories');
    } catch (error) {
      console.error('Failed to fetch sandryla categories:', error);
      return [];
    }
  }

  async createSandrylaCategory(data: any): Promise<any> {
    return this.fetchApi('/sandryla/admin/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateSandrylaCategory(id: string, data: any): Promise<any> {
    return this.fetchApi(`/sandryla/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteSandrylaCategory(id: string): Promise<any> {
    return this.fetchApi(`/sandryla/admin/categories/${id}`, {
      method: 'DELETE',
    });
  }

  async uploadImage(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(`${API_BASE_URL}/upload/image`, {
      method: 'POST',
      headers: ADMIN_USER_ID ? { 'X-User-Id': ADMIN_USER_ID } : undefined,
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Failed to upload image');
    }

    return response.json();
  }

  // ==================== PROMOTIONS ====================
  async getPromotionsAdmin(): Promise<Promotion[]> {
    try {
      return await this.fetchApi('/promotions/admin');
    } catch (error) {
      console.error('Failed to fetch promotions:', error);
      return [];
    }
  }

  async createPromotion(data: Partial<Promotion>): Promise<Promotion> {
    return this.fetchApi('/promotions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePromotion(id: string, data: Partial<Promotion>): Promise<Promotion> {
    return this.fetchApi(`/promotions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deletePromotion(id: string): Promise<any> {
    return this.fetchApi(`/promotions/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== PLACES (دليل الأماكن) ====================

  async getPlacesAdmin(): Promise<any[]> {
    try {
      return await this.fetchApi('/places/admin/all');
    } catch (error) {
      console.error('Failed to fetch places:', error);
      return [];
    }
  }

  async getPlacesAdminStats(): Promise<any> {
    try {
      return await this.fetchApi('/places/admin/stats');
    } catch (error) {
      console.error('Failed to fetch places stats:', error);
      return { totalPlaces: 0, recentPlaces: 0, categoriesBreakdown: [] };
    }
  }

  async updatePlace(id: string, data: any): Promise<any> {
    return this.fetchApi(`/places/admin/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async togglePlaceStatus(id: string, isActive: boolean): Promise<any> {
    return this.fetchApi(`/places/admin/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async refreshPlace(id: string): Promise<any> {
    return this.fetchApi(`/places/admin/${id}/refresh`, {
      method: 'PATCH',
    });
  }

  async deletePlace(id: string): Promise<any> {
    return this.fetchApi(`/places/admin/${id}`, {
      method: 'DELETE',
    });
  }

  async addPlaceAdmin(url: string): Promise<any> {
    return this.fetchApi('/places', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  // ==================== LEARNING (المنح الدراسية) ====================

  async getScholarshipsAdmin(): Promise<any[]> {
    try {
      return await this.fetchApi('/learning/admin/scholarships');
    } catch (error) {
      console.error('Failed to fetch scholarships:', error);
      return [];
    }
  }

  async getScholarshipStats(): Promise<any> {
    try {
      return await this.fetchApi('/learning/admin/stats');
    } catch (error) {
      console.error('Failed to fetch scholarship stats:', error);
      return { total: 0, active: 0, featured: 0, totalRequests: 0, pendingRequests: 0 };
    }
  }

  async scrapeScholarship(url: string): Promise<any> {
    return this.fetchApi('/learning/scholarships/scrape', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  async updateScholarship(id: string, data: any): Promise<any> {
    return this.fetchApi(`/learning/scholarships/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteScholarship(id: string): Promise<any> {
    return this.fetchApi(`/learning/scholarships/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleScholarshipStatus(id: string, isActive: boolean): Promise<any> {
    return this.fetchApi(`/learning/scholarships/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async toggleScholarshipFeatured(id: string, isFeatured: boolean): Promise<any> {
    return this.fetchApi(`/learning/scholarships/${id}/feature`, {
      method: 'PATCH',
      body: JSON.stringify({ isFeatured }),
    });
  }

  async getScholarshipRequests(): Promise<any[]> {
    try {
      return await this.fetchApi('/learning/admin/requests');
    } catch (error) {
      console.error('Failed to fetch scholarship requests:', error);
      return [];
    }
  }

  async updateScholarshipRequestStatus(id: string, status: string, adminNotes?: string): Promise<any> {
    return this.fetchApi(`/learning/admin/requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, ...(adminNotes !== undefined ? { adminNotes } : {}) }),
    });
  }

  // ==================== PUSH NOTIFICATIONS ====================

  async sendBroadcastNotification(title: string, body: string): Promise<any> {
    return this.fetchApi('/v1/notifications/broadcast', {
      method: 'POST',
      body: JSON.stringify({ title, body }),
    });
  }

  async getRegisteredDevices(): Promise<any[]> {
    return this.fetchApi('/v1/notifications/devices');
  }

  async createRegisteredDevice(data: { token: string; userId?: string | null }): Promise<any> {
    return this.fetchApi('/v1/notifications/devices', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRegisteredDevice(id: string, data: { token?: string; userId?: string | null }): Promise<any> {
    return this.fetchApi(`/v1/notifications/devices/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteRegisteredDevice(id: string): Promise<any> {
    return this.fetchApi(`/v1/notifications/devices/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== GENERIC HTTP METHODS ====================

  async get(endpoint: string): Promise<any> {
    return this.fetchApi(endpoint);
  }

  async post(endpoint: string, data?: any): Promise<any> {
    return this.fetchApi(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch(endpoint: string, data?: any): Promise<any> {
    return this.fetchApi(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete(endpoint: string): Promise<any> {
    return this.fetchApi(endpoint, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();
