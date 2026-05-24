import { View, Text, TouchableOpacity, StyleSheet, StatusBar, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function QuoteScreen() {
  const { text, author } = useLocalSearchParams<{ text: string; author: string }>();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <Text style={styles.openQuote}>"</Text>

      <View style={styles.content}>
        <Text style={styles.quoteText}>{'"'}{text}{'"'}</Text>
        {author ? <Text style={styles.author}>— {author}</Text> : null}
      </View>

      <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
        <Text style={styles.closeBtnText}>Close</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f14',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 36,
  },
  openQuote: {
    position: 'absolute',
    top: 80,
    left: 32,
    fontSize: 180,
    lineHeight: 160,
    color: '#ffffff08',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  content: {
    alignItems: 'center',
    gap: 24,
  },
  quoteText: {
    fontSize: 26,
    lineHeight: 42,
    color: '#f0ece4',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontWeight: '400',
    letterSpacing: 0.3,
  },
  author: {
    fontSize: 15,
    color: '#9a8f7e',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
  closeBtn: {
    position: 'absolute',
    bottom: 56,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#ffffff22',
  },
  closeBtnText: {
    color: '#ffffff66',
    fontSize: 15,
    letterSpacing: 1,
  },
});
