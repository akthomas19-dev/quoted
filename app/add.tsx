import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../lib/supabase';

export default function AddQuoteScreen() {
  const router = useRouter();
  const { id, initialText, initialAuthor } = useLocalSearchParams<{
    id: string;
    initialText: string;
    initialAuthor: string;
  }>();

  const isEditing = !!id;
  const [text, setText] = useState(initialText ?? '');
  const [author, setAuthor] = useState(initialAuthor ?? '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!text.trim()) {
      Alert.alert('Required', 'Please enter a quote.');
      return;
    }

    setSaving(true);

    const { error } = isEditing
      ? await supabase
          .from('quotes')
          .update({ text: text.trim(), author: author.trim() || null })
          .eq('id', id)
      : await supabase
          .from('quotes')
          .insert({ text: text.trim(), author: author.trim() || null });

    if (error) {
      Alert.alert('Error', 'Failed to save quote.');
      setSaving(false);
    } else {
      router.back();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <Text style={styles.label}>Quote</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter a quote..."
          placeholderTextColor="#aaa"
          value={text}
          onChangeText={setText}
          multiline
          autoFocus
        />

        <Text style={styles.label}>Author (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Marcus Aurelius"
          placeholderTextColor="#aaa"
          value={author}
          onChangeText={setAuthor}
          returnKeyType="done"
          onSubmitEditing={save}
        />

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={save}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>
            {saving ? 'Saving...' : isEditing ? 'Update Quote' : 'Save Quote'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  inner: { flex: 1, padding: 24, gap: 8 },
  label: { fontSize: 13, fontWeight: '600', color: '#888', textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#fafafa',
    marginBottom: 16,
  },
  textArea: { height: 120, textAlignVertical: 'top' },
  saveBtn: {
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnDisabled: { backgroundColor: '#888' },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
