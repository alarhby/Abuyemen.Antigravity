import 'react-native-url-polyfill/auto';
import "../global.css";
import { Stack, useRouter } from 'expo-router';
import { I18nManager, Platform } from 'react-native';
import { useEffect } from 'react';
import { AppUpdatePrompt } from '../src/components/AppUpdatePrompt';
import { registerForPushNotificationsAsync, setupNotificationListeners } from '../src/services/expoNotifications';

// Force Right-to-Left (RTL) for Arabic language support
// This needs to be at the top level to run as early as possible.
// Note: Changes to RTL require an app restart to take effect.
if (Platform.OS !== 'web') {
  try {
    if (!I18nManager.isRTL) {
      I18nManager.allowRTL(true);
      I18nManager.forceRTL(true);
      // On some devices, the app might need to be reloaded here 
      // using expo-updates or react-native-restart if installed.
    }
  } catch (e) {
    console.error('Error forcing RTL: ', e);
  }
}

export default function Layout() {
  const router = useRouter();

  useEffect(() => {
    // Register for push notifications
    registerForPushNotificationsAsync();

    // Set up listeners for foreground and clicked notifications
    const unsubscribe = setupNotificationListeners(router);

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

