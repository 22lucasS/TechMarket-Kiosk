import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack screenOptions={{
      headerStyle: { backgroundColor: '#f0f2f5' },
      headerTintColor: '#333',
      headerTitleStyle: { fontWeight: 'bold' },
    }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="vitrine" options={{ title: 'Vitrine Virtual', headerLeft: () => null }} />
      <Stack.Screen name="admin" options={{ title: 'Gerenciamento', headerLeft: () => null }} />
    </Stack>
  );
}