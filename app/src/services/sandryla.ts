import { API_URL, fixImageUrl } from './api';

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
  paymentProofUrl: string | null;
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
    try {
      console.log(`[Sandryla] Fetching products from: ${API_URL}/sandryla/products`);
      const response = await fetch(`${API_URL}/sandryla/products`);
      console.log(`[Sandryla] Products response status: ${response.status}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[Sandryla] Failed to fetch products: ${errorText}`);
        throw new Error('Failed to fetch products');
      }
      const data = await response.json();
      // Fix image URLs
      const fixedData = data.map((p: SandrylaProduct) => ({
        ...p,
        images: p.images?.map(img => ({ ...img, url: fixImageUrl(img.url) })) || []
      }));
      console.log(`[Sandryla] Successfully fetched ${fixedData.length} products`);
      return fixedData;
    } catch (error) {
      console.error('[Sandryla] getProducts error:', error);
      throw error;
    }
  },

  getProduct: async (id: string): Promise<SandrylaProduct> => {
    try {
      const url = `${API_URL}/sandryla/products/${id}`;
      console.log(`[Sandryla] Fetching product from: ${url}`);
      const response = await fetch(url);
      console.log(`[Sandryla] Product response status: ${response.status}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[Sandryla] Failed to fetch product: ${errorText}`);
        throw new Error('Failed to fetch product');
      }
      const data = await response.json();
      return {
        ...data,
        images: data.images?.map((img: any) => ({ ...img, url: fixImageUrl(img.url) })) || []
      };
    } catch (error) {
      console.error('[Sandryla] getProduct error:', error);
      throw error;
    }
  },

  // Orders
  createOrder: async (userId: string, data: any): Promise<SandrylaOrder> => {
    try {
      const url = `${API_URL}/sandryla/orders`;
      console.log(`[Sandryla] Creating order at: ${url}`);
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...data }),
      });
      console.log(`[Sandryla] Create order response status: ${response.status}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[Sandryla] Failed to create order: ${errorText}`);
        const error = JSON.parse(errorText);
        throw new Error(error.message || 'Failed to create order');
      }
      return response.json();
    } catch (error) {
      console.error('[Sandryla] createOrder error:', error);
      throw error;
    }
  },

  getMyOrders: async (userId: string): Promise<SandrylaOrder[]> => {
    try {
      const url = `${API_URL}/sandryla/my-orders?userId=${userId}`;
      console.log(`[Sandryla] Fetching orders from: ${url}`);
      const response = await fetch(url);
      console.log(`[Sandryla] Orders response status: ${response.status}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[Sandryla] Failed to fetch orders: ${errorText}`);
        throw new Error('Failed to fetch orders');
      }
      const data = await response.json();
      return data.map((order: any) => ({
        ...order,
        items: order.items?.map((item: any) => ({
          ...item,
          product: item.product ? {
            ...item.product,
            images: item.product.images?.map((img: any) => ({ ...img, url: fixImageUrl(img.url) })) || []
          } : item.product
        })) || []
      }));
    } catch (error) {
      console.error('[Sandryla] getMyOrders error:', error);
      throw error;
    }
  },

  getOrder: async (id: string): Promise<SandrylaOrder> => {
    try {
      const url = `${API_URL}/sandryla/orders/${id}`;
      console.log(`[Sandryla] Fetching order from: ${url}`);
      const response = await fetch(url);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to fetch order');
      }
      const order = await response.json();
      return {
        ...order,
        items: order.items?.map((item: any) => ({
          ...item,
          product: item.product ? {
            ...item.product,
            images: item.product.images?.map((img: any) => ({ ...img, url: fixImageUrl(img.url) })) || []
          } : item.product
        })) || []
      };
    } catch (error) {
      console.error('[Sandryla] getOrder error:', error);
      throw error;
    }
  },

  uploadPaymentProof: async (orderId: string, url: string): Promise<SandrylaOrder> => {
    try {
      const apiUrl = `${API_URL}/sandryla/orders/${orderId}/payment-proof`;
      const response = await fetch(apiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to upload payment proof');
      }
      return response.json();
    } catch (error) {
      console.error('[Sandryla] uploadPaymentProof error:', error);
      throw error;
    }
  },

  // Settings
  getSettings: async (): Promise<SandrylaSettings> => {
    try {
      const url = `${API_URL}/sandryla/settings`;
      console.log(`[Sandryla] Fetching settings from: ${url}`);
      const response = await fetch(url);
      console.log(`[Sandryla] Settings response status: ${response.status}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[Sandryla] Failed to fetch settings: ${errorText}`);
        throw new Error('Failed to fetch settings');
      }
      return response.json();
    } catch (error) {
      console.error('[Sandryla] getSettings error:', error);
      throw error;
    }
  },
};
