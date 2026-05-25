import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { supabase, Quote } from './supabase';

const NOTIFICATION_TIME_KEY = 'notification_time';
const NOTIFICATION_ID_KEY = 'scheduled_notification_id';
const NOTIFICATION_MODE_KEY = 'notification_mode';
const RANDOM_IDS_KEY = 'random_notification_ids';

const RANDOM_DAYS_AHEAD = 30;

export type NotificationMode = 'fixed' | 'random';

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

export async function getSavedMode(): Promise<NotificationMode | null> {
  const mode = await AsyncStorage.getItem(NOTIFICATION_MODE_KEY);
  return (mode as NotificationMode) ?? null;
}

function buildContent(quote: Quote | null) {
  const body = quote
    ? quote.author
      ? `"${quote.text}" — ${quote.author}`
      : `"${quote.text}"`
    : 'No quotes yet — add some in the app!';
  return {
    title: 'Your daily quote',
    body,
    data: { text: quote?.text ?? null, author: quote?.author ?? null, description: quote?.description ?? null },
  };
}

export async function scheduleDaily(hour: number, minute: number): Promise<void> {
  await cancelAllNotifications();

  const { data: quotes } = await supabase.from('quotes').select('*');
  const list = (quotes ?? []) as Quote[];
  const quote = list.length > 0 ? list[Math.floor(Math.random() * list.length)] : null;

  const id = await Notifications.scheduleNotificationAsync({
    content: buildContent(quote),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });

  await AsyncStorage.setItem(NOTIFICATION_ID_KEY, id);
  await AsyncStorage.setItem(NOTIFICATION_TIME_KEY, new Date(0, 0, 0, hour, minute).toISOString());
  await AsyncStorage.setItem(NOTIFICATION_MODE_KEY, 'fixed');
}

export async function scheduleRandom(): Promise<void> {
  await cancelAllNotifications();

  const { data: quotes } = await supabase.from('quotes').select('*');
  const list = (quotes ?? []) as Quote[];

  const ids: string[] = [];
  const now = new Date();

  for (let i = 1; i <= RANDOM_DAYS_AHEAD; i++) {
    const date = new Date(now);
    date.setDate(now.getDate() + i);
    date.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60), 0, 0);

    const quote = list.length > 0 ? list[Math.floor(Math.random() * list.length)] : null;

    const id = await Notifications.scheduleNotificationAsync({
      content: buildContent(quote),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
      },
    });
    ids.push(id);
  }

  await AsyncStorage.setItem(RANDOM_IDS_KEY, JSON.stringify(ids));
  await AsyncStorage.setItem(NOTIFICATION_MODE_KEY, 'random');
}

export async function replenishRandomIfNeeded(): Promise<void> {
  const mode = await getSavedMode();
  if (mode !== 'random') return;

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  if (scheduled.length < 7) {
    await scheduleRandom();
  }
}

export async function sendTestNotification(): Promise<void> {
  const { data: quotes } = await supabase.from('quotes').select('*');
  const list = (quotes ?? []) as Quote[];
  const quote = list.length > 0 ? list[Math.floor(Math.random() * list.length)] : null;

  await Notifications.scheduleNotificationAsync({
    content: buildContent(quote),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 3,
    },
  });
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await AsyncStorage.multiRemove([
    NOTIFICATION_ID_KEY,
    NOTIFICATION_TIME_KEY,
    NOTIFICATION_MODE_KEY,
    RANDOM_IDS_KEY,
  ]);
}
