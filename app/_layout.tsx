import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { requestPermissions, replenishRandomIfNeeded } from '../lib/notifications';

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    requestPermissions();
    replenishRandomIfNeeded();

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const { text, author, description } = response.notification.request.content.data as {
        text: string | null;
        author: string | null;
        description: string | null;
      };
      if (text) {
        router.push({
          pathname: '/quote',
          params: { text, author: author ?? '', description: description ?? '' },
        });
      }
    });

    return () => sub.remove();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        headerTintColor: '#000',
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'My Quotes' }} />
      <Stack.Screen name="add" options={({ route }) => ({
        title: (route.params as any)?.id ? 'Edit Quote' : 'Add Quote',
        presentation: 'modal',
      })} />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      <Stack.Screen name="quote" options={{ headerShown: false, presentation: 'modal' }} />
    </Stack>
  );
}
