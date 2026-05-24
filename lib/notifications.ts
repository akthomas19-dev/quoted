import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { supabase, Quote } from './supabase';

const NOTIFICATION_TIME_KEY = 'notification_time';
const NOTIFICATION_ID_KEY = 'scheduled_notification_id';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily-quote', {
      name: 'Daily Quote',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function getSavedNotificationTime(): Promise<Date | null> {
  const stored = await AsyncStorage.getItem(NOTIFICATION_TIME_KEY);
  if (!stored) return null;
  return new Date(stored);
}

export async function scheduleDaily(hour: number, minute: number): Promise<void> {
  const previousId = await AsyncStorage.getItem(NOTIFICATION_ID_KEY);
  if (previousId) {
    await Notifications.cancelScheduledNotificationAsync(previousId);
  }

  const { data: quotes } = await supabase.from('quotes').select('*');
  const list = (quotes ?? []) as Quote[];
  const quote = list.length > 0 ? list[Math.floor(Math.random() * list.length)] : null;

  const body = quote
    ? quote.author
      ? `"${quote.text}" — ${quote.author}`
      : `"${quote.text}"`
    : 'No quotes yet — add some in the app!';

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Your daily quote',
      body,
      data: { text: quote?.text ?? null, author: quote?.author ?? null },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });

  await AsyncStorage.setItem(NOTIFICATION_ID_KEY, id);
  await AsyncStorage.setItem(
    NOTIFICATION_TIME_KEY,
    new Date(0, 0, 0, hour, minute).toISOString()
  );
}

export async function sendTestNotification(): Promise<void> {
  const { data: quotes } = await supabase.from('quotes').select('*');
  const list = (quotes ?? []) as Quote[];
  const quote = list.length > 0 ? list[Math.floor(Math.random() * list.length)] : null;

  const body = quote
    ? quote.author
      ? `"${quote.text}" — ${quote.author}`
      : `"${quote.text}"`
    : 'No quotes yet — add some in the app!';

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Your daily quote',
      body,
      data: { text: quote?.text ?? null, author: quote?.author ?? null },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 3,
    },
  });
}

export async function cancelDailyNotification(): Promise<void> {
  const id = await AsyncStorage.getItem(NOTIFICATION_ID_KEY);
  if (id) {
    await Notifications.cancelScheduledNotificationAsync(id);
    await AsyncStorage.removeItem(NOTIFICATION_ID_KEY);
    await AsyncStorage.removeItem(NOTIFICATION_TIME_KEY);
  }
}
