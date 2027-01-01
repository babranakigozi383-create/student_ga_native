import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@student_qa_saved_v1';
const SUBJECTS = ['All', 'Math', 'Science', 'History'];

const STARTER_ITEMS = [
  {
    id: '1',
    subject: 'Math',
    question: 'How do you solve a quadratic equation?',
    answer: 'Use the quadratic formula: x = (-b ± √(b² - 4ac)) / 2a.',
    saved: true,
  },
  {
    id: '2',
    subject: 'Science',
    question: 'What is photosynthesis?',
    answer: 'Plants convert sunlight, water, and CO₂ into glucose and oxygen.',
    saved: true,
  },
  {
    id: '3',
    subject: 'History',
    question: 'When did World War II end?',
    answer: 'In 1945 (VE Day in May and VJ Day in September).',
    saved: true,
  },
];

// Replace with your real API / backend endpoint when ready
async function fetchAnswerFromApi(question, subject) {
  const API_URL = ''; // e.g. 'https://your-api.example.com/ask'
  if (!API_URL) {
    return `Draft (${subject}): No API configured yet. Connect your backend endpoint to generate live answers for "${question}".`;
  }
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, subject }),
  });
  if (!res.ok) throw new Error('API request failed');
  const data = await res.json();
  return data.answer || 'No answer returned.';
}

export default function App() {
  const [items, setItems] = useState(STARTER_ITEMS);
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [showAskBox, setShowAskBox] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newSubject, setNewSubject] = useState('Math');
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setItems(JSON.parse(raw));
      } catch {}
    })();
  }, []);

  const persistItems = async (next) => {
    setItems(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSubject =
        selectedSubject === 'All' || item.subject === selectedSubject;
      const matchesSaved = !onlySaved || item.saved;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchesSubject && matchesSaved && matchesQuery;
    });
  }, [items, selectedSubject, onlySaved, search]);

  const handleAskQuestion = async () => {
    const trimmed = newQuestion.trim();
    if (!trimmed) {
      Alert.alert('Enter a question', 'Type what you want to ask first.');
      return;
    }
    setLoadingAnswer(true);
    try {
      const answer = await fetchAnswerFromApi(trimmed, newSubject);
      const entry = {
        id: String(Date.now()),
        subject: newSubject,
        question: trimmed,
        answer,
        saved: true,
      };
      await persistItems([entry, ...items]);
      setNewQuestion('');
      setShowAskBox(false);
    } catch (e) {
      Alert.alert('Could not fetch answer', e.message);
    } finally {
      setLoadingAnswer(false);
    }
  };

  const toggleSave = async (id) => {
    const next = items.map((it) =>
      it.id === id ? { ...it, saved: !it.saved } : it
    );
    await persistItems(next);
  };

  const removeItem = async (id) => {
    const next = items.filter((it) => it.id !== id);
    await persistItems(next);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Student Q&A</Text>
        <TouchableOpacity
          style={styles.askBtn}
          onPress={() => setShowAskBox((v) => !v)}
        >
          <Text style={styles.askBtnText}>
            {showAskBox ? 'Close' : '+ Ask'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search questions or answers..."
          placeholderTextColor="#64748b"
          style={styles.searchInput}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} style={styles.clearBtn}>
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {showAskBox && (
        <View style={styles.composer}>
          <View style={styles.chips}>
            {SUBJECTS.filter((s) => s !== 'All').map((subj) => (
              <TouchableOpacity
                key={subj}
                onPress={() => setNewSubject(subj)}
                style={[
                  styles.chip,
                  newSubject === subj && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    newSubject === subj && styles.chipTextActive,
                  ]}
                >
                  {subj}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            value={newQuestion}
            onChangeText={setNewQuestion}
            placeholder="Ask a new question..."
            placeholderTextColor="#64748b"
            multiline
            style={styles.composerInput}
          />
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleAskQuestion}
            disabled={loadingAnswer}
          >
            {loadingAnswer ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>Get Answer & Save</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.chips}>
        {SUBJECTS.map((subj) => (
          <TouchableOpacity
            key={subj}
            onPress={() => setSelectedSubject(subj)}
            style={[
              styles.chip,
              selectedSubject === subj && styles.chipActive,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                selectedSubject === subj && styles.chipTextActive,
              ]}
            >
              {subj}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          onPress={() => setOnlySaved((v) => !v)}
          style={[styles.chip, onlySaved && styles.chipActive]}
        >
          <Text style={[styles.chipText, onlySaved && styles.chipTextActive]}>
            Saved
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No matching questions yet.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.subject}>{item.subject}</Text>
            <Text style={styles.question}>{item.question}</Text>
            <Text style={styles.answer}>{item.answer}</Text>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => toggleSave(item.id)}>
                <Text style={styles.actionLink}>
                  {item.saved ? 'Saved ✓' : 'Save'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => removeItem(item.id)}>
                <Text style={styles.deleteLink}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 16 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  askBtn: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  askBtnText: { color: '#fff', fontWeight: '600' },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#0f172a',
  },
  clearBtn: { paddingHorizontal: 8, paddingVertical: 10 },
  clearText: { color: '#2563eb', fontWeight: '600' },
  composer: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 10,
  },
  composerInput: {
    minHeight: 70,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    padding: 10,
    color: '#0f172a',
    textAlignVertical: 'top',
  },
  submitBtn: {
    backgroundColor: '#0f172a',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitText: { color: '#fff', fontWeight: '600' },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 10,
  },
  chip: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  chipActive: { backgroundColor: '#2563eb' },
  chipText: { color: '#334155', fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  list: { gap: 12, paddingBottom: 24 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 6,
  },
  subject: { color: '#2563eb', fontWeight: '700', fontSize: 12 },
  question: { color: '#0f172a', fontWeight: '700', fontSize: 16 },
  answer: { color: '#334155', lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 18, marginTop: 6 },
  actionLink: { color: '#2563eb', fontWeight: '600' },
  deleteLink: { color: '#dc2626', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#64748b', marginTop: 32 },
});

