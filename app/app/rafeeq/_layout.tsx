import { Stack } from 'expo-router';

export default function RafeeqLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      {/* Add other screens as we build them */}
    </Stack>
  );
}
