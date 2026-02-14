import { API_URL } from './api';

export interface SouqAlmalahProduct {
  id: string;
  name: string;
  description: string | null;
  marketType: string;
  category: string;
  size: string;
  weight?: number;
  quantity: number;
  price: number;
  shippingFeeKsa: number;
  sheinLink: string | null;
  images: { url: string; order: number }[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SouqAlmalahOrder {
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
  paymentProofUrl?: string;
  items: {
    id: string;
    product: SouqAlmalahProduct;
    price: number;
    shippingFee: number;
    quantity: number;
  }[];
  createdAt: string;
}

export interface SouqAlmalahSettings {
  whatsappNumber: string;
  bankName: string | null;
  iban: string | null;
  accountHolder: string | null;
  maxShippingFee: number;
}

export const souqAlmalahService = {
  // Products - Filter by marketType = "سوق الملح"
  getProducts: async (): Promise<SouqAlmalahProduct[]> => {
    const response = await fetch(`${API_URL}/sandryla/products`);
    if (!response.ok) throw new Error('Failed to fetch products');
    const allProducts = await response.json();
    // Filter only products from "سوق الملح" market
    return allProducts.filter((p: SouqAlmalahProduct) => p.marketType === 'سوق الملح');
  },

  getProduct: async (id: string): Promise<SouqAlmalahProduct> => {
    const response = await fetch(`${API_URL}/sandryla/products/${id}`);
    if (!response.ok) throw new Error('Failed to fetch product');
    const product = await response.json();
    // Ensure the product is from "سوق الملح" market
    if (product.marketType !== 'سوق الملح') {
      throw new Error('Product not found in سوق الملح');
    }
    return product;
  },

  // Orders
  createOrder: async (userId: string, data: any): Promise<SouqAlmalahOrder> => {
    const response = await fetch(`${API_URL}/sandryla/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        userId, 
        ...data
      }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'Failed to create order';
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.message || errorMessage;
      } catch (e) {
        // Could not parse error
      }
      throw new Error(errorMessage);
    }
    
    return response.json();
  },

  getMyOrders: async (userId: string): Promise<SouqAlmalahOrder[]> => {
    const response = await fetch(`${API_URL}/sandryla/my-orders?userId=${userId}`);
    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
  },

  getOrder: async (id: string): Promise<SouqAlmalahOrder> => {
    const response = await fetch(`${API_URL}/sandryla/orders/${id}`);
    if (!response.ok) throw new Error('Failed to fetch order');
    return response.json();
  },

  // Settings
  getSettings: async (): Promise<SouqAlmalahSettings> => {
    const response = await fetch(`${API_URL}/sandryla/settings`);
    if (!response.ok) throw new Error('Failed to fetch settings');
    return response.json();
  },

  uploadPaymentProof: async (orderId: string, url: string): Promise<any> => {
    const response = await fetch(`${API_URL}/sandryla/orders/${orderId}/payment-proof`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Failed to upload payment proof');
    }

    return response.json();
  },
};
