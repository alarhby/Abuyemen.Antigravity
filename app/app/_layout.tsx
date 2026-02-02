import 'react-native-url-polyfill/auto';
import "../global.css";
import { Stack } from 'expo-router';
import { theme } from '../theme';

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.white,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerTitleAlign: 'center',
      }}
    >
      <Stack.Screen name="index" options={{ title: 'الرئيسية' }} />
      <Stack.Screen name="news" options={{ title: 'أخبار اليمن' }} />
    </Stack>
  );
}
