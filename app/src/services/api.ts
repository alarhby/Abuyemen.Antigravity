import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Get the API URL from environment variable or fallback for local development
const getApiUrl = () => {
  // Primary: Use environment variable if available (Vercel production URL)
  const envApiUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envApiUrl && envApiUrl.startsWith('https://')) {
    console.log(`✅ Using API URL from environment: ${envApiUrl}`);
    return envApiUrl;
  }
  
  // Fallback to Vercel API
  const fallbackUrl = 'https://abuyemen-api.vercel.app';
  console.log(`🔗 Using Vercel API URL: ${fallbackUrl}`);
  return fallbackUrl;
};

export const API_URL = getApiUrl();

// Log the final API URL
console.log('✅ Final API URL:', API_URL);

/**
 * Ensures image URLs point to the production API instead of localhost
 */
export const fixImageUrl = (url: string | null | undefined): string => {
  if (!url) return '';
  // If the URL contains localhost:3001, replace it with the production URL
  if (url.includes('localhost:3001')) {
    return url.replace(/http:\/\/localhost:3001/g, 'https://abuyemen-api.vercel.app');
  }
  // Handle relative paths if any
  if (url.startsWith('/public/')) {
    return `https://abuyemen-api.vercel.app${url}`;
  }
  return url;
};

// Add a fetch wrapper with better error logging
const originalFetch = global.fetch;
global.fetch = function(...args: any[]) {
  console.log(`📡 API Request: ${args[0]}`);
  return originalFetch.apply(this, args)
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
  post: async (url: string, body: any, config?: any) => {
    const response = await fetch(`${API_URL}${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    return { data, status: response.status, ok: response.ok };
  },
  put: async (url: string, body: any, config?: any) => {
    const response = await fetch(`${API_URL}${url}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    return { data, status: response.status, ok: response.ok };
  },
  patch: async (url: string, body: any, config?: any) => {
    const response = await fetch(`${API_URL}${url}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      body: JSON.stringify(body),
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
