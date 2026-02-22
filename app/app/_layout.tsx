import 'react-native-url-polyfill/auto';
import "../global.css";
import { Stack } from 'expo-router';
import { I18nManager } from 'react-native';

// Force Right-to-Left format across the entire application directly
try {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
} catch (e) {
  console.log('Error forcing RTL: ', e);
}

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'الرئيسية' }} />
      <Stack.Screen name="news" options={{ title: 'أخبار اليمن' }} />
    </Stack>
  );
}
