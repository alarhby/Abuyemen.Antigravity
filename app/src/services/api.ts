import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Get the API URL from environment variable or fallback for local development
const getApiUrl = () => {
  // 1. Priority: Use environment variable if available (Honoring the EXPO_PUBLIC_API_URL environment config first)
  const envApiUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envApiUrl) {
    console.log(`✅ Using API URL from environment: ${envApiUrl}`);
    return envApiUrl;
  }

  // 2. In development mode, dynamically connect to the local NestJS server if no env var is set
  if (__DEV__) {
    // Attempt to get the Metro bundler IP to connect from real devices on the same network
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
      const host = hostUri.split(':')[0];
      const localUrl = `http://${host}:3001`;
      console.log(`🔗 [DEV] Dynamic Local API URL detected from hostUri: ${localUrl}`);
      return localUrl;
    }
    
    // Fallback local IP addresses for simulators/emulators
    const fallbackLocalUrl = Platform.OS === 'android' ? 'http://10.0.2.2:3001' : 'http://localhost:3001';
    console.log(`🔗 [DEV] Fallback Local API URL: ${fallbackLocalUrl}`);
    return fallbackLocalUrl;
  }
  
  // Fallback when EXPO_PUBLIC_API_URL is not configured
  const fallbackUrl =
    Platform.OS === 'android' ? 'http://10.0.2.2:3001' : 'http://localhost:3001';
  console.log(`🔗 Using fallback API URL: ${fallbackUrl}`);
  return fallbackUrl;
};

export const API_URL = getApiUrl();

// Log the final API URL
console.log('✅ Final API URL:', API_URL);

/**
 * Ensures image URLs point to the correct API
 */
export const fixImageUrl = (url: string | null | undefined): string => {
  if (!url) return '';
  // If the URL is already absolute, return it as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  // Handle relative paths
  if (url.startsWith('/')) {
    return `${API_URL}${url}`;
  }
  if (url.startsWith('public/')) {
    return `${API_URL}/${url}`;
  }
  return url;
};

// Add a fetch wrapper with better error logging
const originalFetch = global.fetch;
global.fetch = function(this: any, ...args: any[]) {
  console.log(`📡 API Request: ${args[0]}`);
  return originalFetch.apply(this, args as any)
    .then(response => {
      if (!response.ok) {
        console.error(`❌ API Error: ${response.status} ${response.statusText} from ${args[0]}`);
      }
      return response;
    })
    .catch(error => {
      console.error(`❌ Network Error: ${error.message} when calling ${args[0]}`);
      throw error;
    });
} as any;

/**
 * Basic API client that mimics axios for consistency across services
 */
export const api = {
  get: async (url: string, config?: any) => {
    const response = await fetch(`${API_URL}${url}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
    });
    const data = await response.json();
    return { data, status: response.status, ok: response.ok };
  },
  post: async (url: string, body?: any, config?: any) => {
    const response = await fetch(`${API_URL}${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    return { data, status: response.status, ok: response.ok };
  },
  put: async (url: string, body?: any, config?: any) => {
    const response = await fetch(`${API_URL}${url}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    return { data, status: response.status, ok: response.ok };
  },
  patch: async (url: string, body?: any, config?: any) => {
    const response = await fetch(`${API_URL}${url}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    return { data, status: response.status, ok: response.ok };
  },
  delete: async (url: string, config?: any) => {
    const response = await fetch(`${API_URL}${url}`, {
      method: 'DELETE',
      headers: {
        ...config?.headers,
      },
    });
    const data = await response.json();
    return { data, status: response.status, ok: response.ok };
  },
};
