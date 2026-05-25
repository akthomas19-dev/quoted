import { useState, useLayoutEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router';
import { supabase } from '../lib/supabase';

export default function AddQuoteScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { id, initialText, initialAuthor, initialDescription } = useLocalSearchParams<{
    id: string;
    initialText: string;
    initialAuthor: string;
    initialDescription: string;
  }>();

  const isEditing = !!id;
  const [text, setText] = useState(initialText ?? '');
  const [author, setAuthor] = useState(initialAuthor ?? '');
  const [description, setDescription] = useState(initialDescription ?? '');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity onPress={() => router.back()} style={styles.cancelBtn}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const deleteQuote = () => {
    Alert.alert('Delete Quote', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          const { error } = await supabase.from('quotes').delete().eq('id', id);
          if (error) {
            Alert.alert('Error', 'Failed to delete quote.');
            setDeleting(false);
          } else {
            router.back();
          }
        },
      },
    ]);
  };

  const save = async () => {
    if (!text.trim()) {
      Alert.alert('Required', 'Please enter a quote.');
      return;
    }

    setSaving(true);

    const { error } = isEditing
      ? await supabase
          .from('quotes')
          .update({ text: text.trim(), author: author.trim() || null, description: description.trim() || null })
          .eq('id', id)
      : await supabase
          .from('quotes')
          .insert({ text: text.trim(), author: author.trim() || null, description: description.trim() || null });

    if (error) {
      Alert.alert('Error', 'Failed to save quote.');
      setSaving(false);
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.inner}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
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

        <Text style={styles.label}>Description (optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="What does this quote mean to you? How can you apply it?"
          placeholderTextColor="#aaa"
          value={description}
          onChangeText={setDescription}
          multiline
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

        {isEditing && (
          <TouchableOpacity
            style={[styles.deleteBtn, deleting && styles.saveBtnDisabled]}
            onPress={deleteQuote}
            disabled={deleting}
          >
            <Text style={styles.deleteBtnText}>{deleting ? 'Deleting...' : 'Delete Quote'}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  inner: { padding: 24, gap: 8, paddingBottom: 80 },
  cancelBtn: { paddingHorizontal: 4 },
  cancelBtnText: { fontSize: 16, color: '#000' },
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
  deleteBtn: {
    borderWidth: 1,
    borderColor: '#ff3b30',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  deleteBtnText: { color: '#ff3b30', fontSize: 16, fontWeight: '600' },
});
