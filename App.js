import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  View,
} from 'react-native';

const SUBJECTS = ['All', 'Math', 'Science', 'History'];

const QA_ITEMS = [
  {
    id: '1',
    subject: 'Math',
    question: 'How do you solve a quadratic equation?',
    answer: 'Use the quadratic formula: x = (-b ± √(b² - 4ac)) / 2a.',
  },
  {
    id: '2',
    subject: 'Science',
    question: 'What is photosynthesis?',
    answer: 'The process plants use to convert sunlight, water, and CO₂ into glucose and oxygen.',
  },
  {
    id: '3',
    subject: 'History',
    question: 'When did World War II end?',
    answer: 'In 1945 (VE Day in May and VJ Day in September).',
  },
];

export default function App() {
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = QA_ITEMS.filter((item) => {
    const matchesSubject = selectedSubject === 'All' || item.subject === selectedSubject;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q);
    return matchesSubject && matchesQuery;
  });

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Student Q&A</Text>

      <TextInput
        style={styles.input}
        placeholder="Search questions or answers..."
        value={query}
        onChangeText={setQuery}
      />

      <View style={styles.pills}>
        {SUBJECTS.map((subj) => {
          const active = subj === selectedSubject;
          return (
            <TouchableOpacity
              key={subj}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => setSelectedSubject(subj)}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{subj}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.subject}>{item.subject}</Text>
            <Text style={styles.question}>{item.question}</Text>
            <Text style={styles.answer}>{item.answer}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No matching questions yet.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f9', padding: 16 },
  title: { fontSize: 26, fontWeight: '700', marginBottom: 12, color: '#111827' },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 12,
  },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
  },
  pillActive: { backgroundColor: '#2563eb' },
  pillText: { color: '#374151', fontWeight: '600' },
  pillTextActive: { color: '#fff' },
  list: { gap: 10, paddingBottom: 24 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  subject: { fontSize: 12, fontWeight: '700', color: '#2563eb', marginBottom: 4 },
  question: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 6 },
  answer: { fontSize: 14, color: '#4b5563', lineHeight: 20 },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 24 },
});

