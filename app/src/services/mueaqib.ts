import { api } from './api';
import { authService } from './auth';

export interface MueaqibServiceType {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

export interface MueaqibRequest {
  id: string;
  serviceId: string;
  service: MueaqibServiceType;
  description: string;
  status: 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  userId: string;
  moaqebId?: string;
  moaqeb?: { id: string; name: string; phone?: string };
  user?: { id: string; name: string; phone?: string };
  attachments: { id: string; url: string; type: string }[];
  logs: { id: string; status: string; note?: string; createdAt: string }[];
  createdAt: string;
}

export const mueaqibService = {
  getServices: async () => {
    try {
      const response = await api.get('/mueaqib/services');
      return response.data || [];
    } catch (error) {
      console.error('Fetch Services Error:', error);
      return [];
    }
  },

  getRequests: async () => {
    try {
      const user = await authService.getCurrentUser();
      if (!user) return [];
      
      const response = await api.get('/mueaqib/requests', {
          headers: { 'x-user-id': user.id }
      });
      return response.data;
    } catch (error) {
       console.error('Fetch Requests Error:', error);
       return [];
    }
  },

  createRequest: async (data: { serviceId: string; description: string; attachments?: string[] }) => {
    try {
      const user = await authService.getCurrentUser();
      if (!user) throw new Error('يرجى تسجيل الدخول أولاً');

      const response = await api.post('/mueaqib/requests', data, {
           headers: { 'x-user-id': user.id }
      });
      return response.data;
    } catch (error) {
       console.error('Create Request Error:', error);
       throw error;
    }
  },

  getRequest: async (id: string) => {
      try {
          const response = await api.get(`/mueaqib/requests/${id}`);
          return response.data;
      } catch (error) {
          console.error('Fetch Request details error', error);
          throw error;
      }
  },

  getMarketplaceRequests: async () => {
      try {
        // Assuming anyone can see marketplace for now, or check if user is moaqeb
        const response = await api.get('/mueaqib/marketplace');
        return response.data || [];
      } catch (error) {
          console.error('Fetch Marketplace Error:', error);
          return [];
      }
  },

  acceptTask: async (requestId: string) => {
      try {
          const user = await authService.getCurrentUser();
          if (!user) throw new Error('يرجى تسجيل الدخول');
          
          const response = await api.patch(`/mueaqib/requests/${requestId}/accept`, {}, {
              headers: { 'x-user-id': user.id }
          });
          return response.data;
      } catch (error) {
          console.error('Accept Task Error:', error);
          throw error;
      }
  },
  
  updateStatus: async (requestId: string, status: string, note?: string) => {
      try {
          const user = await authService.getCurrentUser();
          if (!user) throw new Error('No user');

          const response = await api.patch(`/mueaqib/requests/${requestId}/status`, { status, note }, {
              headers: { 'x-user-id': user.id }
          });
          return response.data;
      } catch (error) {
          throw error;
      }
  }
}
