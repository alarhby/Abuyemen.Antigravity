import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './api';
import { authService } from './auth';
import { useNotificationStore } from './notificationStore';

// Configure notification handling for foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Request permissions and obtain the Expo Push Token.
 * Then registers it on the backend.
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!Device.isDevice) {
    console.log('📱 [Notifications] Must use physical device for Push Notifications');
    return null;
  }

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('❌ [Notifications] Failed to get push token for push notification!');
      return null;
    }

    // Get the Expo push token
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: undefined, // Will use expo configuration project ID automatically
    });
    const token = tokenData.data;
    console.log('🔑 [Notifications] Expo Push Token:', token);

    // Get current user if logged in
    const user = await authService.getCurrentUser();
    const userId = user?.id || null;

    // Post to the backend endpoint to register/update
    const response = await fetch(`${API_URL}/v1/notifications/register-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        token,
        userId,
        platform: Platform.OS,
      }),
    });

    if (response.ok) {
      console.log('✅ [Notifications] Registered push token on backend successfully');
      await AsyncStorage.setItem('expo_push_token', token);
    } else {
      console.error('❌ [Notifications] Failed to register push token on backend status:', response.status);
    }

    return token;
  } catch (error) {
    console.error('❌ [Notifications] Error registering for push notifications:', error);
    return null;
  }
}

/**
 * Sets up foreground and background notification listeners.
 */
export function setupNotificationListeners(router: any) {
  // Foreground listener
  const notificationListener = Notifications.addNotificationReceivedListener((notification) => {
    console.log('🔔 [Notifications] Notification received in foreground:', notification);
    const content = notification.request.content;
    const data = content.data || {};
    const title = String(content.title || data.title || 'إشعار جديد');
    const body = String(content.body || data.body || '');

    // Add to Zustand local store
    useNotificationStore.getState().addNotification({
      id: notification.request.identifier,
      title,
      body,
      data,
    });
  });

  // Background/Response listener (when user taps the notification)
  const responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
    console.log('👆 [Notifications] Notification clicked:', response);
    const { notification } = response;
    const content = notification.request.content;
    const data = content.data || {};
    const title = String(content.title || data.title || 'إشعار جديد');
    const body = String(content.body || data.body || '');

    // Add to Zustand local store and mark as read
    const store = useNotificationStore.getState();
    const id = notification.request.identifier;
    
    store.addNotification({
      id,
      title,
      body,
      data,
    });
    store.markAsRead(id);

    // Redirect user to the specific news details page if newsId exists
    if (data?.newsId) {
      console.log(`✈️ Redirecting to news details page for newsId: ${data.newsId}`);
      setTimeout(() => {
        router.push(`/news/${data.newsId}`);
      }, 100);
    } else {
      // Go to notifications screen
      console.log('✈️ Redirecting to notifications page');
      setTimeout(() => {
        router.push('/news/notifications');
      }, 100);
    }
  });

  return () => {
    notificationListener.remove();
    responseListener.remove();
  };
}
