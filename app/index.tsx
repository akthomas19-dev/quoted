import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { supabase, Quote } from '../lib/supabase';

export default function QuotesScreen() {
  const router = useRouter();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchQuotes = async () => {
    const { data, error } = await supabase
      .from('quotes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Error', 'Failed to load quotes.');
    } else {
      setQuotes(data ?? []);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchQuotes();
    }, [])
  );

  const onLongPress = (item: Quote) => {
    Alert.alert(item.text.length > 60 ? item.text.slice(0, 60) + '…' : item.text, undefined, [
      {
        text: 'Edit',
        onPress: () =>
          router.push({
            pathname: '/add',
            params: { id: item.id, initialText: item.text, initialAuthor: item.author ?? '' },
          }),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('quotes').delete().eq('id', item.id);
          if (error) {
            Alert.alert('Error', 'Failed to delete quote.');
          } else {
            setQuotes((prev) => prev.filter((q) => q.id !== item.id));
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={quotes}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchQuotes(); }} />
        }
        contentContainerStyle={quotes.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No quotes yet</Text>
            <Text style={styles.emptySubtitle}>Tap + to add your first quote</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onLongPress={() => onLongPress(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.quoteText}>{'“'}{item.text}{'”'}</Text>
            {item.author ? <Text style={styles.author}>— {item.author}</Text> : null}
          </TouchableOpacity>
        )}
      />

      <View style={styles.footer}>
        <TouchableOpacity style={styles.settingsBtn} onPress={() => router.push('/settings')}>
          <Text style={styles.settingsBtnText}>⚙ Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/add')}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 16, paddingBottom: 100 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: '#000' },
  emptySubtitle: { fontSize: 15, color: '#888' },
  card: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 8,
  },
  quoteText: { fontSize: 16, color: '#111', lineHeight: 24 },
  author: { fontSize: 14, color: '#666' },
  footer: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    left: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingsBtn: {
    backgroundColor: '#f0f0f0',
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  settingsBtnText: { fontSize: 15, color: '#333', fontWeight: '500' },
  addBtn: {
    backgroundColor: '#000',
    borderRadius: 32,
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: { fontSize: 28, color: '#fff', lineHeight: 32 },
});
