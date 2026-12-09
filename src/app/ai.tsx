import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AiChatScreen() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'Hello Sokha! Ask me any everyday health question in English or Khmer—like the benefits of sleep, healthy food, or which NSSF clinic to visit.',
    },
  ]);

  const sendQuick = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      {
        role: 'ai',
        text: trimmed.toLowerCase().includes('sleep')
          ? 'Getting 7–8 hours of sleep strengthens your immune system, helps control blood pressure, and improves memory. (UI Preview — connects to public AI API)'
          : 'Great question! Here is general wellness guidance. Remember to consult a verified MoH doctor on CamHealth for medical diagnoses.',
      },
    ]);
    setQuestion('');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Built-in AI Health Assistant</Text>
        <Text style={styles.sub}>Powered by Public AI API (Khmer & English)</Text>

        <View style={styles.chips}>
          <TouchableOpacity style={styles.chip} onPress={() => sendQuick('What are the benefits of sleep?')}>
            <Text style={styles.chipTxt}>😴 Benefits of sleep</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.chip} onPress={() => sendQuick('Tips for high blood pressure')}>
            <Text style={styles.chipTxt}>❤️ Blood pressure tips</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.chatBox} contentContainerStyle={{ gap: 10 }}>
          {messages.map((m, idx) => (
            <View key={idx} style={m.role === 'user' ? styles.userBubble : styles.aiBubble}>
              <Text style={m.role === 'user' ? styles.userTxt : styles.aiTxt}>{m.text}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            value={question}
            onChangeText={setQuestion}
            placeholder="Ask a health question..."
            placeholderTextColor="#64748B"
            style={styles.input}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={() => sendQuick(question)}>
            <Text style={styles.sendTxt}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F4F8F7' },
  container: { flex: 1, padding: 18, gap: 10 },
  title: { fontSize: 22, fontWeight: '800', color: '#0F1D34' },
  sub: { fontSize: 12, color: '#64748B', marginTop: -4 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { backgroundColor: '#E5F7EF', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1, borderColor: '#10A36B' },
  chipTxt: { fontSize: 12, fontWeight: '700', color: '#0F1D34' },
  chatBox: { flex: 1, marginTop: 4 },
  aiBubble: { alignSelf: 'flex-start', maxWidth: '85%', backgroundColor: '#FFF', padding: 13, borderRadius: 16, borderWidth: 1, borderColor: '#DCE8E5' },
  userBubble: { alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: '#10A36B', padding: 13, borderRadius: 16 },
  aiTxt: { fontSize: 14, color: '#0F1D34', lineHeight: 20 },
  userTxt: { fontSize: 14, color: '#FFF', lineHeight: 20 },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1, backgroundColor: '#FFF', borderRadius: 14, paddingHorizontal: 14,
    paddingVertical: 11, borderWidth: 1, borderColor: '#DCE8E5', fontSize: 14, color: '#0F1D34',
  },
  sendBtn: { backgroundColor: '#10A36B', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14 },
  sendTxt: { color: '#FFF', fontWeight: '700', fontSize: 14 },
});
