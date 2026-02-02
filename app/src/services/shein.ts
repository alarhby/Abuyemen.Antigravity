import { API_URL } from './api';

export interface SheinOrder {
  id: string;
  cartLink: string;
  description?: string;
  totalPrice?: number;
  appFee?: number;
  shippingFee?: number;
  finalPrice?: number;
  currency: string;
  status: string;
  paymentProofUrl?: string;
  warehouseStatus?: string;
  yemenShipmentDetails?: string;
  trackingNumber?: string;
  createdAt: string;
}

export const sheinService = {
  createOrder: async (userId: string, cartLink: string, description?: string, userName?: string, userPhone?: string) => {
    try {
      console.log('API_URL:', API_URL);
      console.log('Sending request to:', `${API_URL}/shein/orders`);
      console.log('Request body:', { userId, cartLink, description, userName, userPhone });
      
      const response = await fetch(`${API_URL}/shein/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, cartLink, description, userName, userPhone }),
      });
      
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      const data = await response.json();
      console.log('Response data:', data);
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('Error in createOrder service:', error);
      throw error;
    }
  },

  getUserOrders: async (userId: string) => {
    const response = await fetch(`${API_URL}/shein/orders?userId=${userId}`);
    return response.json();
  },

  uploadPaymentProof: async (orderId: string, userId: string, proofUrl: string) => {
    const response = await fetch(`${API_URL}/shein/orders/${orderId}/payment-proof`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, proofUrl }),
    });
    return response.json();
  },

  confirmDelivery: async (orderId: string, userId: string) => {
    const response = await fetch(`${API_URL}/shein/orders/${orderId}/confirm-delivery`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    });
    return response.json();
  },

  addReview: async (reviewData: any) => {
     const response = await fetch(`${API_URL}/shein/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData),
    });
    return response.json(); 
  }
};
