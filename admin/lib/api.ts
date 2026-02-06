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
  errorCount: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    items: number;
  };
}

class ApiService {
  private async fetchApi(endpoint: string, options?: RequestInit, retries = 2): Promise<any> {
    try {
        const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
        const response = await fetch(url, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...(ADMIN_USER_ID ? { 'X-User-Id': ADMIN_USER_ID } : {}),
            ...(options?.headers || {}),
          },
        });

        if (!response.ok) {
          throw new Error(`API Error: ${response.statusText}`);
        }

        return response.json();
    } catch (error: any) {
        // Retry on network errors or specifically ERR_NETWORK_CHANGED (which shows up as a TypeError in fetch)
        if (retries > 0) {
            console.warn(`Network error, retrying... (${retries} left)`, error);
            await new Promise(resolve => setTimeout(resolve, 1000));
            return this.fetchApi(endpoint, options, retries - 1);
        }
        throw error;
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
}

export const apiService = new ApiService();
