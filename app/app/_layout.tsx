import 'react-native-url-polyfill/auto';
import "../global.css";
import { Stack, useRouter } from 'expo-router';
import { I18nManager } from 'react-native';
import { useEffect, useRef } from 'react';
import { AppUpdatePrompt } from '../src/components/AppUpdatePrompt';
import { registerForPushNotificationsAsync, setupNotificationListeners } from '../src/services/expoNotifications';
import { resolveHomeScreenRoute } from '../src/services/homeScreen';

// Force Right-to-Left (RTL) for Arabic language support on Android
try {
  if (!I18nManager.isRTL) {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
  }
} catch (e) {
  console.error('Error forcing RTL: ', e);
}

export default function Layout() {
  const router = useRouter();
  const hasResolvedHome = useRef(false);

  useEffect(() => {
    // Register for push notifications
    registerForPushNotificationsAsync();

    // Set up listeners for foreground and clicked notifications
    const unsubscribe = setupNotificationListeners(router);

    // Resolve backend-configured Home Screen once on startup
    if (!hasResolvedHome.current) {
      hasResolvedHome.current = true;
      resolveHomeScreenRoute().then((targetRoute) => {
        if (targetRoute && targetRoute !== '/') {
          console.log(`🏠 Redirecting to backend-configured Home Screen: ${targetRoute}`);
          router.replace(targetRoute as any);
        }
      });
    }

    return () => {
      unsubscribe();
    };
  }, [router]);

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" options={{ title: 'الرئيسية' }} />
        <Stack.Screen name="news" options={{ title: 'أخبار اليمن' }} />
      </Stack>
      <AppUpdatePrompt />
    </>
  );
}

