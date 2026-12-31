import { Platform } from 'react-native';
import { api, API_URL } from './api';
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

  getMyMoaqebStatus: async (): Promise<{ isMoaqeb: boolean; services: any[] }> => {
    try {
      const user = await authService.getCurrentUser();
      if (!user?.id) return { isMoaqeb: false, services: [] };
      const response = await api.get('/mueaqib/me/status', {
        headers: { 'x-user-id': user.id },
      });
      return response.data || { isMoaqeb: false, services: [] };
    } catch {
      return { isMoaqeb: false, services: [] };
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

  createRequest: async (data: {
    serviceId: string;
    description: string;
    contactName?: string;
    contactPhone?: string;
    contactCity?: string;
    attachments?: string[];
  }) => {
    try {
      const user = await authService.getCurrentUser();
      const headers: Record<string, string> = {};
      if (user?.id) {
        headers['x-user-id'] = user.id;
      }

      const response = await api.post('/mueaqib/requests', data, { headers });
      return response.data;
    } catch (error) {
      console.error('Create Request Error:', error);
      throw error;
    }
  },

  uploadFile: async (file: { uri: string; name: string; type: string }): Promise<string> => {
    try {
      const formData = new FormData();
      
      // Sanitize mime type
      const mimeType = file.type === 'image/jpg' ? 'image/jpeg' : file.type;

      if (Platform.OS === 'web') {
        // On web, fetch the blob from the URI and create a File object
        const response = await fetch(file.uri);
        const blob = await response.blob();
        const fileObj = new File([blob], file.name, { type: mimeType });
        formData.append('image', fileObj);
      } else {
        // On mobile, uri needs to be formatted
        const uri = Platform.OS === 'android' ? file.uri : file.uri.replace('file://', '');
        
        formData.append('image', {
          uri: uri,
          name: file.name,
          type: mimeType,
        } as any);
      }

      const uploadResponse = await fetch(`${API_URL}/upload/image`, {
        method: 'POST',
        body: formData,
        // MUST NOT set Content-Type header when sending FormData
      });

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error('Upload failed:', errorText);
        throw new Error('فشل رفع الملف');
      }
      
      const result = await uploadResponse.json();
      return result.url; // Return the final URL
    } catch (error) {
      console.error('Upload File Error:', error);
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
      const user = await authService.getCurrentUser();
      const headers: Record<string, string> = {};
      if (user?.id) headers['x-user-id'] = user.id;
      const response = await api.get('/mueaqib/marketplace', { headers });
      return response.data || [];
    } catch (error) {
      console.error('Fetch Marketplace Error:', error);
      return [];
    }
  },

  getMoaqebTasks: async () => {
    try {
        const user = await authService.getCurrentUser();
        if (!user) return [];
        const response = await api.get('/mueaqib/moaqeb/tasks', {
            headers: { 'x-user-id': user.id }
        });
        return response.data || [];
    } catch (error) {
        console.error('Fetch Moaqeb Tasks Error:', error);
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
