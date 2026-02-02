import { API_URL } from './api';

export interface SandrylaProduct {
  id: string;
  name: string;
  description: string | null;
  category: string;
  size: string;
  quantity: number;
  price: number;
  shippingFeeKsa: number;
  sheinLink: string | null;
  images: { url: string; order: number }[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SandrylaOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  country: string;
  city: string;
  district: string;
  street: string;
  houseNumber: string;
  paymentMethod: 'BANK_TRANSFER' | 'CASH_ON_DELIVERY';
  totalPrice: number;
  totalShipping: number;
  finalPrice: number;
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELED';
  items: {
    id: string;
    product: SandrylaProduct;
    price: number;
    shippingFee: number;
    quantity: number;
  }[];
  createdAt: string;
}

export interface SandrylaSettings {
  whatsappNumber: string;
  bankName: string | null;
  iban: string | null;
  accountHolder: string | null;
  maxShippingFee: number;
}

export const sandrylaService = {
  // Products
  getProducts: async (): Promise<SandrylaProduct[]> => {
    const response = await fetch(`${API_URL}/sandryla/products`);
    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
  },

  getProduct: async (id: string): Promise<SandrylaProduct> => {
    const response = await fetch(`${API_URL}/sandryla/products/${id}`);
    if (!response.ok) throw new Error('Failed to fetch product');
    return response.json();
  },

  // Orders
  createOrder: async (userId: string, data: any): Promise<SandrylaOrder> => {
    const response = await fetch(`${API_URL}/sandryla/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, ...data }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create order');
    }
    return response.json();
  },

  getMyOrders: async (userId: string): Promise<SandrylaOrder[]> => {
    const response = await fetch(`${API_URL}/sandryla/my-orders?userId=${userId}`);
    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
  },

  // Settings
  getSettings: async (): Promise<SandrylaSettings> => {
    const response = await fetch(`${API_URL}/sandryla/settings`);
    if (!response.ok) throw new Error('Failed to fetch settings');
    return response.json();
  },
};
