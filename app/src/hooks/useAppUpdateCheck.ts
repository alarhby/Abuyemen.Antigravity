import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { api } from '../services/api';

export interface AppVersionInfo {
  latestVersion: string;
  minimumVersion: string;
  playStoreUrl?: string;
  appStoreUrl?: string;
  releaseNotes?: {
    ar: string;
    en: string;
  };
}

export interface UpdateCheckResult {
  updateAvailable: boolean;
  isRequired: boolean;
  latestVersion: string;
  playStoreUrl: string;
  appStoreUrl: string;
  releaseNotes?: {
    ar: string;
    en: string;
  };
  isLoading: boolean;
  error: Error | null;
  dismissModal: () => void;
  triggerCheck: () => Promise<void>;
}

// Fallback Store URLs for Abu Yemen App
const FALLBACK_PLAY_STORE_URL = 'market://details?id=com.abuyemen.app';
const FALLBACK_APP_STORE_URL = 'itms-apps://itunes.apple.com/app/id6470000000'; // Replace with actual iOS App ID when live

/**
 * Parses and compares two semantic version strings (e.g., '1.0.2' and '1.1.0')
 * Returns true if local version is strictly older than remote version.
 */
export function isVersionOlder(local: string, remote: string): boolean {
  const localParts = local.replace(/[^0-9.]/g, '').split('.').map(Number);
  const remoteParts = remote.replace(/[^0-9.]/g, '').split('.').map(Number);

  for (let i = 0; i < Math.max(localParts.length, remoteParts.length); i++) {
    const localPart = localParts[i] ?? 0;
    const remotePart = remoteParts[i] ?? 0;
    if (localPart < remotePart) return true;
    if (localPart > remotePart) return false;
  }
  return false;
}

export function useAppUpdateCheck(): UpdateCheckResult {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [updateAvailable, setUpdateAvailable] = useState<boolean>(false);
  const [isRequired, setIsRequired] = useState<boolean>(false);
  const [latestVersion, setLatestVersion] = useState<string>('1.0.0');
  const [playStoreUrl, setPlayStoreUrl] = useState<string>(FALLBACK_PLAY_STORE_URL);
  const [appStoreUrl, setAppStoreUrl] = useState<string>(FALLBACK_APP_STORE_URL);
  const [releaseNotes, setReleaseNotes] = useState<AppVersionInfo['releaseNotes']>();

  const localVersion = Constants.expoConfig?.version ?? '1.0.0';

  const checkVersion = async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log(`🔍 Checking app version. Local version: ${localVersion}`);
      
      // Fetch version config from the backend
      const response = await api.get(`/app/version?platform=${Platform.OS}`).catch(() => {
        // Fallback gracefully without triggering mock updates when offline or endpoint is not ready
        console.warn('⚠️ Version check endpoint failed. Using local version as fallback.');
        return {
          ok: true,
          data: {
            latestVersion: localVersion,
            minimumVersion: localVersion,
            playStoreUrl: FALLBACK_PLAY_STORE_URL,
            appStoreUrl: FALLBACK_APP_STORE_URL,
            releaseNotes: {
              ar: '',
              en: ''
            }
          }
        };
      });

      if (response && response.ok && response.data) {
        const {
          latestVersion: remoteLatest,
          minimumVersion: remoteMin,
          playStoreUrl: remotePlayStore,
          appStoreUrl: remoteAppStore,
          releaseNotes: remoteNotes,
        } = response.data as AppVersionInfo;

        const isOptionalUpdate = isVersionOlder(localVersion, remoteLatest);
        const isForceUpdate = isVersionOlder(localVersion, remoteMin);

        if (isForceUpdate) {
          setIsRequired(true);
          setUpdateAvailable(true);
        } else if (isOptionalUpdate) {
          setIsRequired(false);
          setUpdateAvailable(true);
        } else {
          setUpdateAvailable(false);
          setIsRequired(false);
        }

        setLatestVersion(remoteLatest);
        setPlayStoreUrl(remotePlayStore || FALLBACK_PLAY_STORE_URL);
        setAppStoreUrl(remoteAppStore || FALLBACK_APP_STORE_URL);
        setReleaseNotes(remoteNotes);
      } else {
        throw new Error('Invalid version response from server');
      }
    } catch (err: any) {
      console.error('❌ Failed checking app version:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      // Fail silently for user so the app remains usable even if backend is offline
      setUpdateAvailable(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkVersion();
  }, []);

  const dismissModal = () => {
    if (!isRequired) {
      setUpdateAvailable(false);
    }
  };

  return {
    updateAvailable,
    isRequired,
    latestVersion,
    playStoreUrl,
    appStoreUrl,
    releaseNotes,
    isLoading,
    error,
    dismissModal,
    triggerCheck: checkVersion,
  };
}
