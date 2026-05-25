import { useState, useCallback, useLayoutEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect, useNavigation } from 'expo-router';
import { supabase, type Quote } from '../lib/supabase';

export default function QuotesScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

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

  useLayoutEffect(() => {
    navigation.setOptions({
      title: `My Quotes (${quotes.length})`,
    });
  }, [quotes.length]);

  useFocusEffect(
    useCallback(() => {
      fetchQuotes();
    }, [])
  );

  const onLongPress = (item: Quote) => {
    router.push({
      pathname: '/add',
      params: { id: item.id, initialText: item.text, initialAuthor: item.author ?? '', initialDescription: item.description ?? '' },
    });
  };

  const filtered = search.trim()
    ? quotes.filter(
        (q) =>
          q.text.toLowerCase().includes(search.toLowerCase()) ||
          (q.author ?? '').toLowerCase().includes(search.toLowerCase())
      )
    : quotes;

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search quotes..."
          placeholderTextColor="#aaa"
          value={search}
          onChangeText={setSearch}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchQuotes(); }} />
        }
        ListHeaderComponent={
          quotes.length > 0 ? (
            <Text style={styles.hint}>Hold down on a quote to edit</Text>
          ) : null
        }
        contentContainerStyle={filtered.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {search.trim() ? 'No matches found' : 'No quotes yet'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {search.trim() ? 'Try a different search' : 'Tap New Quote to get started'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push({ pathname: '/quote', params: { text: item.text, author: item.author ?? '', description: item.description ?? '' } })}
            onLongPress={() => onLongPress(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.quoteText}>{'“'}{item.text}{'”'}</Text>
            {item.author ? <Text style={styles.author}>— {item.author}</Text> : null}
          </TouchableOpacity>
        )}
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.settingsBtn} onPress={() => router.push('/settings')}>
          <Text style={styles.settingsBtnText}>Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/add')}>
          <Text style={styles.addBtnText}>New Quote</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    backgroundColor: '#fff',
  },
  searchInput: {
    backgroundColor: '#f2f2f2',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#000',
  },
  listContent: { padding: 16, paddingBottom: 120 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: '#000' },
  emptySubtitle: { fontSize: 15, color: '#888' },
  hint: { fontSize: 13, color: '#aaa', marginBottom: 12, textAlign: 'center' },
  card: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 8,
  },
  quoteText: { fontSize: 16, color: '#111', lineHeight: 24 },
  author: { fontSize: 14, color: '#666' },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 12,
  },
  settingsBtn: {
    flex: 1,
    backgroundColor: '#e0e0e0',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsBtnText: { fontSize: 15, color: '#333', fontWeight: '600' },
  addBtn: {
    flex: 1,
    backgroundColor: '#000',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: { fontSize: 15, color: '#fff', fontWeight: '600' },
});
