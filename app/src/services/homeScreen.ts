import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './api';

const HOME_SCREEN_CACHE_KEY = '@abuyemen:home_screen_config';

export interface HomeScreenConfig {
  enabled: boolean;
  homeScreenPage: string;
  configuredPage?: string;
}

const ALLOWED_ROUTES = new Set([
  '/',
  '/news',
  '/ads',
  '/rafeeq',
  '/shein',
  '/mueaqib',
  '/place',
  '/learning',
  '/lms',
  '/posts',
  '/embassy',
]);

function normalizeRoute(route: unknown): string {
  if (typeof route === 'string' && ALLOWED_ROUTES.has(route)) {
    return route;
  }
  return '/';
}

/**
 * Fetches the active Home Screen configuration from the VPS backend.
 * Falls back to the last cached value if offline, or '/' by default.
 */
export async function resolveHomeScreenRoute(): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(`${API_URL}/settings/home-screen`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (response.ok) {
      const data: HomeScreenConfig = await response.json();
      const target =
        data.enabled === false ? '/' : normalizeRoute(data.homeScreenPage);

      await AsyncStorage.setItem(
        HOME_SCREEN_CACHE_KEY,
        JSON.stringify({ enabled: data.enabled !== false, homeScreenPage: target }),
      );
      return target;
    }
  } catch (error) {
    console.warn('⚠️ Could not fetch home screen config from VPS, using cached fallback:', error);
  } finally {
    clearTimeout(timeout);
  }

  try {
    const cached = await AsyncStorage.getItem(HOME_SCREEN_CACHE_KEY);
    if (cached) {
      const parsed: HomeScreenConfig = JSON.parse(cached);
      return parsed.enabled === false ? '/' : normalizeRoute(parsed.homeScreenPage);
    }
  } catch {
    // Ignore storage read errors
  }

  return '/';
}
