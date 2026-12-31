import { useState, useEffect, useRef, useCallback } from 'react';
import { Platform, AppState, AppStateStatus } from 'react-native';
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
  currentVersion: string;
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

// Fallback Store URLs for Suhail App
const FALLBACK_PLAY_STORE_URL = 'market://details?id=com.suhail.myapp';
const FALLBACK_APP_STORE_URL = 'itms-apps://itunes.apple.com/app/id6470000000';

/**
 * Parses and compares two semantic version strings (e.g., '1.0.9' and '1.0.10')
 * Returns true if local version is strictly older than remote version.
 */
export function isVersionOlder(local: string, remote: string): boolean {
  const localParts = local.replace(/[^0-9.]/g, '').split('.').map((n) => parseInt(n, 10) || 0);
  const remoteParts = remote.replace(/[^0-9.]/g, '').split('.').map((n) => parseInt(n, 10) || 0);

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
  const [latestVersion, setLatestVersion] = useState<string>('1.0.10');
  const [playStoreUrl, setPlayStoreUrl] = useState<string>(FALLBACK_PLAY_STORE_URL);
  const [appStoreUrl, setAppStoreUrl] = useState<string>(FALLBACK_APP_STORE_URL);
  const [releaseNotes, setReleaseNotes] = useState<AppVersionInfo['releaseNotes']>();

  const dismissedVersionRef = useRef<string | null>(null);
  const lastCheckTimeRef = useRef<number>(0);

  const localVersion = Constants.expoConfig?.version ?? '1.0.10';

  const checkVersion = useCallback(async (force = false) => {
    const now = Date.now();
    // Avoid spamming the endpoint when switching apps rapidly (5 min cooldown unless forced)
    if (!force && now - lastCheckTimeRef.current < 5 * 60 * 1000 && lastCheckTimeRef.current > 0) {
      return;
    }
    lastCheckTimeRef.current = now;

    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get(`/app/version?platform=${Platform.OS}`).catch(() => null);

      if (response && response.ok && response.data) {
        const {
          latestVersion: remoteLatest,
          minimumVersion: remoteMin,
          playStoreUrl: remotePlayStore,
          appStoreUrl: remoteAppStore,
          releaseNotes: remoteNotes,
        } = response.data as AppVersionInfo;

        const effectiveLatest = remoteLatest || remoteMin || localVersion;
        const effectiveMin = remoteMin || '1.0.0';

        const hasNewerVersion = isVersionOlder(localVersion, effectiveLatest);
        const isForceUpdate = isVersionOlder(localVersion, effectiveMin);

        setLatestVersion(effectiveLatest);
        setPlayStoreUrl(remotePlayStore || FALLBACK_PLAY_STORE_URL);
        setAppStoreUrl(remoteAppStore || FALLBACK_APP_STORE_URL);
        setReleaseNotes(remoteNotes);

        if (hasNewerVersion || isForceUpdate) {
          // If user already skipped this exact version during this session, don't nag again
          if (dismissedVersionRef.current === effectiveLatest && !force) {
            setUpdateAvailable(false);
          } else {
            setIsRequired(isForceUpdate);
            setUpdateAvailable(true);
          }
        } else {
          setUpdateAvailable(false);
          setIsRequired(false);
        }
      }
    } catch (err: any) {
      setError(err instanceof Error ? err : new Error(String(err)));
      setUpdateAvailable(false);
    } finally {
      setIsLoading(false);
    }
  }, [localVersion]);

  useEffect(() => {
    checkVersion(true);

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        checkVersion(false);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [checkVersion]);

  const dismissModal = useCallback(() => {
    dismissedVersionRef.current = latestVersion;
    setUpdateAvailable(false);
  }, [latestVersion]);

  return {
    updateAvailable,
    isRequired,
    currentVersion: localVersion,
    latestVersion,
    playStoreUrl,
    appStoreUrl,
    releaseNotes,
    isLoading,
    error,
    dismissModal,
    triggerCheck: () => checkVersion(true),
  };
}
