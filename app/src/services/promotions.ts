import { api } from './api';

export interface Promotion {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  link: string; // Deep link like "/mueaqib" or "shein/orders"
  isActive: boolean;
  order: number;
}

export const promotionService = {
  getActivePromotions: async (): Promise<Promotion[]> => {
    try {
      const response = await api.get('/promotions');
      return response.data || [];
    } catch (error) {
      console.error('Fetch Promotions Error:', error);
      return [];
    }
  },

  getAllPromotions: async (): Promise<Promotion[]> => {
    try {
      const response = await api.get('/promotions/admin');
      return response.data || [];
    } catch (error) {
      console.error('Fetch Admin Promotions Error:', error);
      return [];
    }
  },

  createPromotion: async (data: Partial<Promotion>) => {
    const response = await api.post('/promotions', data);
    return response.data;
  },

  updatePromotion: async (id: string, data: Partial<Promotion>) => {
    const response = await api.patch(`/promotions/${id}`, data);
    return response.data;
  },

  deletePromotion: async (id: string) => {
    const response = await api.delete(`/promotions/${id}`);
    return response.data;
  }
};
