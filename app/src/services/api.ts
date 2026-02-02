import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Get the local network IP from Expo's debug server URL
const getApiUrl = () => {
  // For web, always use localhost since the browser runs on the same machine
  if (Platform.OS === 'web') {
    const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
    console.log(`🌐 Platform: Web - using ${hostname}`);
    return `http://${hostname}:3001`;
  }
  
  // For physical devices, try to get the network IP from Expo
  const debuggerHost = Constants.expoConfig?.hostUri;
  
  if (debuggerHost) {
    // Extract IP from debuggerHost (e.g., "192.168.8.200:8081")
    const host = debuggerHost.split(':')[0];
    const networkUrl = `http://${host}:3001`;
    console.log(`📱 Platform: ${Platform.OS} - using network IP from Expo`);
    console.log(`🔗 Debugger Host: ${debuggerHost}`);
    console.log(`🔗 API URL: ${networkUrl}`);
    return networkUrl;
  }
  
  // Fallback to platform-specific localhost
  console.log(`📱 Platform: ${Platform.OS} - using platform-specific localhost`);
  const fallbackUrl = Platform.select({
    android: 'http://10.0.2.2:3001', // Android emulator
    ios: 'http://localhost:3001',     // iOS simulator
    default: 'http://localhost:3001',
  }) as string;
  
  console.log(`🔗 Fallback API URL: ${fallbackUrl}`);
  return fallbackUrl;
};

export const API_URL = getApiUrl();

// Log the final API URL
console.log('✅ Final API URL:', API_URL);
