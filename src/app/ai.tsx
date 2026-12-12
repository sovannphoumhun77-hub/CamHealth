import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { chatWithCamHealthAi } from '@/services/camhealthApi';

type ChatMessage = {
  id: string;
  role: 'ai' | 'user';
  text: string;
};

type QuickTopic = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  prompt: string;
  reply: string;
};

const QUICK_TOPICS: QuickTopic[] = [
  {
    id: 'health',
    label: 'Health Assistant',
    icon: 'heart',
    iconColor: '#E11D48',
    prompt: 'What everyday health tips should I follow for my heart?',
    reply:
      'For heart health: aim for 30 minutes of brisk walking daily, reduce salty fish sauce and processed foods, drink 1.5–2L of water, and take prescribed medications on schedule. Consult a verified MoH doctor on CamHealth for medical diagnoses.',
  },
  {
    id: 'translate',
    label: 'Khmer Translation',
    icon: 'globe-outline',
    iconColor: '#0284C7',
    prompt: 'Translate "Take 1 tablet after breakfast daily" into Khmer',
    reply:
      'Khmer translation:\n"លេបថ្នាំ ១ គ្រាប់ រៀងរាល់ព្រឹក បន្ទាប់ពីញ៉ាំអាហាររួច" (Take 1 tablet every morning after breakfast). Ask anytime if you want your prescription instructions translated!',
  },
  {
    id: 'diet',
    label: 'Diet & BP Planner',
    icon: 'nutrition-outline',
    iconColor: '#057A55',
    prompt: 'Suggest a healthy Cambodian meal plan for high blood pressure',
    reply:
      'Low-sodium Cambodian meal ideas:\n• Breakfast: Rice porridge (បបរស) with steamed fish and ginger, low salt.\n• Lunch: Stir-fried morning glory with garlic and grilled chicken breast.\n• Dinner: Sour fish soup (សម្លម្ជូរ) with plenty of vegetables and brown rice.',
  },
  {
    id: 'sleep',
    label: 'Sleep & Wellness',
    icon: 'moon-outline',
    iconColor: '#7C3AED',
    prompt: 'How can I improve my sleep quality?',
    reply:
      'Good sleep (7–8 hours) helps regulate blood pressure and blood sugar. Try keeping a fixed bedtime, avoiding caffeine after 2 PM, and putting screens away 30 minutes before sleeping.',
  },
  {
    id: 'nssf',
    label: 'NSSF Clinic Guide',
    icon: 'medkit-outline',
    iconColor: '#D97706',
    prompt: 'Which hospitals near me accept NSSF?',
    reply:
      'Public hospitals like Calmette Hospital, Khmer-Soviet Friendship Hospital, and National Pediatric Hospital accept NSSF and IDPoor. Open the Hospitals tab on CamHealth to view live distance, wait time, and book an appointment.',
  },
];

function getSmartReply(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes('sleep') || lower.includes('rest')) {
    return QUICK_TOPICS[3].reply;
  }
  if (lower.includes('blood') || lower.includes('diet') || lower.includes('food') || lower.includes('bp')) {
    return QUICK_TOPICS[2].reply;
  }
  if (lower.includes('khmer') || lower.includes('translat')) {
    return QUICK_TOPICS[1].reply;
  }
  if (lower.includes('nssf') || lower.includes('hospital') || lower.includes('clinic')) {
    return QUICK_TOPICS[4].reply;
  }
  if (lower.includes('heart') || lower.includes('health')) {
    return QUICK_TOPICS[0].reply;
  }
  return 'Thanks for asking CamHealth AI! I can help with wellness tips, Khmer/English medical translation, blood pressure diet plans, and finding NSSF-verified hospitals. For personal diagnosis, please consult a verified MoH doctor.';
}

export default function AiChatScreen({ onClose }: { onClose?: () => void }) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const handleSend = async (text: string, customReply?: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = Date.now();
    setMessages((prev) => [...prev, { id: `${now}-u`, role: 'user', text: trimmed }]);
    setQuestion('');

    let reply = customReply ?? '';
    if (!reply) {
      try {
        const res = await chatWithCamHealthAi(trimmed, 'en');
        reply = res.reply;
      } catch {
        reply = getSmartReply(trimmed);
      }
    }
    setMessages((prev) => [...prev, { id: `${now}-a`, role: 'ai', text: reply }]);
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 60);
  };

  const handleNewChat = () => {
    setMessages([]);
    setQuestion('');
  };

  const hasText = question.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeTop} edges={['top']}>
      {/* DG-style Top Header Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={onClose}
          style={styles.topIconBtn}
          accessibilityLabel="Back"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>CamHealth AI</Text>
        <TouchableOpacity
          onPress={onClose}
          style={styles.topCloseBtn}
          accessibilityLabel="Close CamHealth AI"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="close-circle-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Sub-bar with Menu icon & New Chat */}
      <View style={styles.subBar}>
        <TouchableOpacity
          onPress={handleNewChat}
          style={styles.subMenuBtn}
          accessibilityLabel="Reset chat">
          <Ionicons name="menu-outline" size={22} color="#1E293B" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleNewChat} activeOpacity={0.7}>
          <Text style={styles.newChatTxt}>New Chat</Text>
        </TouchableOpacity>
        <View style={styles.subMenuBtn} />
      </View>

      {/* Main Content */}
      <KeyboardAvoidingView
        style={styles.bodyWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            messages.length === 0 && styles.welcomeScrollContent,
          ]}
          showsVerticalScrollIndicator={false}>
          {messages.length === 0 ? (
            <View style={styles.welcomeContainer}>
              {/* Friendly Health Bot Mascot Badge */}
              <View style={styles.mascotRing}>
                <View style={styles.mascotInner}>
                  <Ionicons name="sparkles" size={34} color="#057A55" />
                </View>
                <View style={styles.mascotStatusDot} />
              </View>

              <Text style={styles.welcomeTitle}>Welcome to CamHealth AI</Text>
              <Text style={styles.welcomeSubtitle}>
                Please type below! We will try our best to assist you.
              </Text>

              {/* DG-style Wrapped Suggestion Pills */}
              <View style={styles.pillGrid}>
                {QUICK_TOPICS.map((topic) => (
                  <TouchableOpacity
                    key={topic.id}
                    style={styles.topicPill}
                    activeOpacity={0.78}
                    onPress={() => handleSend(topic.prompt, topic.reply)}>
                    <Ionicons name={topic.icon} size={16} color={topic.iconColor} />
                    <Text style={styles.topicPillTxt}>{topic.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.chatThread}>
              {messages.map((m) => (
                <View
                  key={m.id}
                  style={[
                    styles.bubble,
                    m.role === 'user' ? styles.userBubble : styles.aiBubble,
                  ]}>
                  {m.role === 'ai' && (
                    <View style={styles.aiBadgeRow}>
                      <Ionicons name="sparkles" size={13} color="#057A55" />
                      <Text style={styles.aiBadgeTxt}>CamHealth AI</Text>
                    </View>
                  )}
                  <Text style={m.role === 'user' ? styles.userTxt : styles.aiTxt}>
                    {m.text}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {/* DG-style Bottom Composer */}
        <View
          style={[
            styles.composerOuter,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}>
          <View style={styles.composerCard}>
            <TextInput
              style={styles.composerInput}
              placeholder="Ask me anything!"
              placeholderTextColor="#94A3B8"
              value={question}
              onChangeText={setQuestion}
              onSubmitEditing={() => handleSend(question)}
              returnKeyType="send"
              multiline
            />
            <View style={styles.composerActions}>
              <TouchableOpacity
                style={styles.plusBtn}
                onPress={handleNewChat}
                accessibilityLabel="New question">
                <Ionicons name="add" size={20} color="#475569" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.sendArrowBtn,
                  hasText ? styles.sendArrowActive : styles.sendArrowIdle,
                ]}
                onPress={() => handleSend(question)}
                disabled={!hasText}
                accessibilityLabel="Send message">
                <Ionicons
                  name="arrow-up"
                  size={18}
                  color={hasText ? '#FFFFFF' : '#94A3B8'}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeTop: {
    flex: 1,
    backgroundColor: '#057A55',
  },
  topBar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    backgroundColor: '#057A55',
  },
  topIconBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCloseBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  subBar: {
    height: 44,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  subMenuBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newChatTxt: {
    fontSize: 15,
    fontWeight: '700',
    color: '#057A55',
  },
  bodyWrap: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  welcomeScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 28,
  },
  welcomeContainer: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
  },
  mascotRing: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#ECFDF5',
    borderWidth: 2,
    borderColor: '#A7F3D0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  mascotInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#057A55',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  mascotStatusDot: {
    position: 'absolute',
    bottom: 4,
    right: 6,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 22,
    lineHeight: 20,
    paddingHorizontal: 12,
  },
  pillGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  topicPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  topicPillTxt: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  chatThread: {
    gap: 12,
    paddingBottom: 8,
  },
  bubble: {
    maxWidth: '86%',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderTopLeftRadius: 4,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#057A55',
    borderTopRightRadius: 4,
  },
  aiBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 5,
  },
  aiBadgeTxt: {
    fontSize: 11,
    fontWeight: '700',
    color: '#057A55',
  },
  aiTxt: {
    fontSize: 14,
    lineHeight: 20,
    color: '#1E293B',
  },
  userTxt: {
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  composerOuter: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  composerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  composerInput: {
    fontSize: 15,
    color: '#0F172A',
    minHeight: 36,
    maxHeight: 96,
    paddingTop: 0,
    paddingBottom: 8,
  },
  composerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  plusBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendArrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendArrowIdle: {
    backgroundColor: '#E2E8F0',
  },
  sendArrowActive: {
    backgroundColor: '#057A55',
  },
});
