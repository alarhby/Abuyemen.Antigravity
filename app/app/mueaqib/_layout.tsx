import { Stack } from 'expo-router';
import { theme } from '../../theme';

export default function MueaqibLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontFamily: 'Cairo-Bold', // Assuming Cairo font is used
        },
        headerTitleAlign: 'center',
        contentStyle: {
          backgroundColor: '#f3f4f6', // gray-100
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'خدمات التعقيب' }} />
      <Stack.Screen name="create" options={{ title: 'طلب جديد' }} />
      <Stack.Screen name="[id]" options={{ title: 'تفاصيل الطلب' }} />
      <Stack.Screen name="marketplace" options={{ title: 'سوق الطلبات' }} />
    </Stack>
  );
}
