import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import { ComponentProps, useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth-context';
import AiChatScreen from './ai';

type IconName = ComponentProps<typeof Ionicons>['name'];
type ActivityPerson = 'Myself' | 'Grandma (78)' | 'Child (7)';

const GREEN = '#057A55';
const DEEP_GREEN = '#065F46';
const NAVY = '#0F2744';

const SERVICES: { title: string; icon: IconName; color: string; bg: string; route: string }[] = [
  { title: 'Visits', icon: 'calendar-outline', color: '#057A55', bg: '#ECFDF5', route: '/schedule' },
  { title: 'Payment', icon: 'card-outline', color: '#0284C7', bg: '#EFF6FF', route: '/records?section=bills' },
  { title: 'Refills', icon: 'medkit-outline', color: '#D97706', bg: '#FEF3C7', route: '/records?section=prescriptions' },
  { title: 'Lab Reports', icon: 'clipboard-outline', color: '#7C3AED', bg: '#F5F3FF', route: '/records?section=labs' },
  { title: 'Vaccines', icon: 'shield-checkmark-outline', color: '#0D9488', bg: '#CCFBF1', route: '/records?section=vaccines' },
  { title: 'Hospitals', icon: 'location-outline', color: '#2563EB', bg: '#DBEAFE', route: '/map' },
];

const PERSON_DASHBOARD: Record<
  ActivityPerson,
  {
    memberKey: string;
    visitTag: string;
    visitTitle: string;
    visitSub: string;
    queueBadge: string;
    medTitle: string;
    medSub: string;
  }
> = {
  Myself: {
    memberKey: 'sokha',
    visitTag: 'NEXT VISIT • NSSF FREE',
    visitTitle: 'Tomorrow, 09:00 AM',
    visitSub: 'Dr. Chan Dara • Calmette Hospital (Cardiology)',
    queueBadge: 'Queue #42',
    medTitle: 'Propranolol 10mg',
    medSub: '2 refills left • Covered by NSSF',
  },
  'Grandma (78)': {
    memberKey: 'mother',
    visitTag: 'MONTHLY DIABETES VISIT • NSSF FREE',
    visitTitle: '12 Dec, 08:30 AM',
    visitSub: 'Dr. Chan Dara • Every 12th at Calmette',
    queueBadge: 'Senior 65+ #08',
    medTitle: 'Metformin & Amlodipine',
    medSub: '4 days left • Request refill now',
  },
  'Child (7)': {
    memberKey: 'child',
    visitTag: 'CHILD VACCINE • NSSF FREE',
    visitTitle: '18 Dec, 09:30 AM',
    visitSub: 'Dr. Sokunthea • National Pediatric Hospital',
    queueBadge: 'Scheduled',
    medTitle: 'Child Growth & Vaccines',
    medSub: '2/3 vaccines completed • On track',
  },
};

const HEALTH_FEED: {
  id: string;
  tag: string;
  isVideo?: boolean;
  duration: string;
  title: string;
  summary: string;
  accent: string;
  icon: IconName;
}[] = [
  {
    id: '1',
    tag: 'VIDEO • 2 MIN',
    isVideo: true,
    duration: 'Khmer & English',
    title: 'Managing Diabetes & Blood Pressure for Seniors',
    summary:
      'Daily habits for elderly patients: take medicine after meals, limit sugary drinks and salty fish sauce, and attend monthly NSSF check-ups.',
    accent: '#057A55',
    icon: 'play-circle',
  },
  {
    id: '2',
    tag: 'HEALTH GUIDE',
    duration: '3 min read',
    title: '7 Benefits of Getting 7–8 Hours of Sleep',
    summary:
      'Quality sleep lowers blood pressure, strengthens immunity, stabilizes blood sugar, and improves daily focus.',
    accent: '#0284C7',
    icon: 'moon-outline',
  },
  {
    id: '3',
    tag: 'VIDEO • 3 MIN',
    isVideo: true,
    duration: 'Parent Guide',
    title: 'Newborn & Child Vaccination Checklist',
    summary:
      'Never miss BCG, Hepatitis B, Polio, or DTP doses. All immunisations recorded by MoH hospitals sync automatically into your Child profile.',
    accent: '#7C3AED',
    icon: 'play-circle',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const [person, setPerson] = useState<ActivityPerson>('Myself');
  const [aiOpen, setAiOpen] = useState(false);
  const [selectedTip, setSelectedTip] = useState<(typeof HEALTH_FEED)[number] | null>(null);

  const dash = PERSON_DASHBOARD[person];
  const go = (path: string) => router.push(path as Href);
  const goService = (route: string) => {
    if (route.startsWith('/records?')) {
      go(`${route}&member=${dash.memberKey}`);
    } else {
      go(route);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Signature CamHealth Emerald Header */}
        <View style={styles.heroHeader}>
          <View style={styles.topRow}>
            <TouchableOpacity
              style={styles.userLeft}
              onPress={() => go('/records?member=sokha')}
              activeOpacity={0.85}>
              <Image
                source={require('../../assets/images/bopha_avatar.jpg')}
                style={styles.avatar}
              />
              <View>
                <Text style={styles.helloSub}>Good morning,</Text>
                <View style={styles.nameRow}>
                  <Text style={styles.userName}>Chan Bopha</Text>
                  <View style={styles.nssfTag}>
                    <Text style={styles.nssfTagTxt}>NSSF</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>

            <View style={styles.topActions}>
              <TouchableOpacity style={styles.headerIconBtn} onPress={() => go('/schedule')}>
                <Ionicons name="notifications-outline" size={20} color="#FFFFFF" />
                <View style={styles.notifDot} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerIconBtn} onPress={signOut}>
                <Ionicons name="lock-closed-outline" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Integrated Care Circle Switcher */}
          <View style={styles.switcherWrap}>
            {(['Myself', 'Grandma (78)', 'Child (7)'] as ActivityPerson[]).map((p) => {
              const active = person === p;
              return (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPerson(p)}
                  style={[styles.switchPill, active && styles.switchPillActive]}
                  activeOpacity={0.85}>
                  <Text style={[styles.switchTxt, active && styles.switchTxtActive]}>{p}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Main Body */}
        <View style={styles.body}>
          {/* 1. Primary Focus Card: Next Visit & Live Queue */}
          <TouchableOpacity
            style={styles.priorityCard}
            onPress={() => go('/schedule')}
            activeOpacity={0.9}>
            <View style={styles.rowBetween}>
              <View style={styles.visitTagPill}>
                <View style={styles.livePulse} />
                <Text style={styles.visitTagTxt}>{dash.visitTag}</Text>
              </View>
              <View style={styles.queueChip}>
                <Text style={styles.queueChipTxt}>{dash.queueBadge}</Text>
              </View>
            </View>

            <Text style={styles.priorityTitle}>{dash.visitTitle}</Text>
            <Text style={styles.prioritySub}>{dash.visitSub}</Text>

            <View style={styles.priorityFooter}>
              <Text style={styles.priorityLink}>View Schedule & Live Queue</Text>
              <Ionicons name="arrow-forward" size={16} color={GREEN} />
            </View>
          </TouchableOpacity>

          {/* 2. Quick Services Dock (Clean 3x2 inside one unified card) */}
          <View style={styles.sectionBlock}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Quick Services</Text>
              <TouchableOpacity onPress={() => go(`/records?member=${dash.memberKey}`)}>
                <Text style={styles.actionLink}>Full Profile</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.servicesCard}>
              {SERVICES.map((item) => (
                <TouchableOpacity
                  key={item.title}
                  style={styles.serviceTile}
                  onPress={() => goService(item.route)}
                  activeOpacity={0.75}>
                  <View style={[styles.serviceIcon, { backgroundColor: item.bg }]}>
                    <Ionicons name={item.icon} size={22} color={item.color} />
                  </View>
                  <Text style={styles.serviceLabel} numberOfLines={1}>
                    {item.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* 3. Actionable Medication / Health Reminder Strip */}
          <TouchableOpacity
            style={styles.reminderStrip}
            onPress={() => go(`/records?section=prescriptions&member=${dash.memberKey}`)}
            activeOpacity={0.85}>
            <View style={styles.reminderIcon}>
              <Ionicons name="medical-outline" size={20} color="#D97706" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reminderTitle}>{dash.medTitle}</Text>
              <Text style={styles.reminderSub}>{dash.medSub}</Text>
            </View>
            <View style={styles.reminderBtn}>
              <Text style={styles.reminderBtnTxt}>Open</Text>
            </View>
          </TouchableOpacity>

          {/* 4. Health Tips & Guides */}
          <View style={styles.sectionBlock}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Health Tips & Guides</Text>
              <TouchableOpacity onPress={() => setAiOpen(true)}>
                <Text style={styles.actionLink}>Ask CamHealth AI</Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 10 }}>
              {HEALTH_FEED.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.feedCard}
                  onPress={() => setSelectedTip(item)}
                  activeOpacity={0.85}>
                  <View style={[styles.feedThumb, { backgroundColor: `${item.accent}15` }]}>
                    <Ionicons name={item.icon} size={26} color={item.accent} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.feedTag, { color: item.accent }]}>{item.tag}</Text>
                      <Text style={styles.feedDur}>{item.duration}</Text>
                    </View>
                    <Text style={styles.feedTitle}>{item.title}</Text>
                    <Text style={styles.feedSummary} numberOfLines={2}>
                      {item.summary}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating CamHealth AI Assistant Button */}
      <TouchableOpacity style={styles.floatingAi} onPress={() => setAiOpen(true)} activeOpacity={0.9}>
        <Ionicons name="sparkles" size={18} color="#34D399" />
        <Text style={styles.floatingAiText}>AI</Text>
      </TouchableOpacity>

      {/* Health Tip / Video Preview Modal */}
      <Modal
        visible={selectedTip !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedTip(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.tipModalCard}>
            {selectedTip && (
              <>
                <View style={styles.rowBetween}>
                  <Text style={[styles.feedTag, { color: selectedTip.accent }]}>{selectedTip.tag}</Text>
                  <TouchableOpacity onPress={() => setSelectedTip(null)}>
                    <Ionicons name="close" size={22} color="#64748B" />
                  </TouchableOpacity>
                </View>
                {selectedTip.isVideo && (
                  <View style={[styles.videoPlayerBox, { backgroundColor: NAVY }]}>
                    <Ionicons name="play-circle" size={48} color="#34D399" />
                    <Text style={styles.videoCap}>Khmer & English Health Video Preview</Text>
                  </View>
                )}
                <Text style={styles.tipModalTitle}>{selectedTip.title}</Text>
                <Text style={styles.tipModalBody}>{selectedTip.summary}</Text>
                <TouchableOpacity
                  style={styles.askAiMoreBtn}
                  onPress={() => {
                    setSelectedTip(null);
                    setAiOpen(true);
                  }}>
                  <Ionicons name="sparkles-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.askAiMoreTxt}>Ask AI More About This</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* CamHealth AI Modal */}
      <Modal visible={aiOpen} animationType="slide" onRequestClose={() => setAiOpen(false)}>
        <AiChatScreen onClose={() => setAiOpen(false)} />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: GREEN },
  scrollContent: { flexGrow: 1, backgroundColor: '#F4F7F6', paddingBottom: 92 },

  heroHeader: {
    backgroundColor: GREEN,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    gap: 14,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  userLeft: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#A7F3D0',
  },
  helloSub: { fontSize: 11, color: '#D1FAE5', fontWeight: '600' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 1 },
  userName: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  nssfTag: {
    backgroundColor: DEEP_GREEN,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  nssfTagTxt: { fontSize: 10, fontWeight: '800', color: '#6EE7B7' },

  topActions: { flexDirection: 'row', gap: 8 },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FBBF24',
  },

  switcherWrap: {
    flexDirection: 'row',
    backgroundColor: 'rgba(6, 95, 70, 0.55)',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  switchPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  switchPillActive: {
    backgroundColor: '#FFFFFF',
  },
  switchTxt: { fontSize: 12, fontWeight: '700', color: '#D1FAE5' },
  switchTxtActive: { color: GREEN },

  body: { padding: 16, gap: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },

  priorityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    gap: 6,
    shadowColor: '#057A55',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  visitTagPill: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  livePulse: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#10B981' },
  visitTagTxt: { fontSize: 10, fontWeight: '800', color: GREEN, letterSpacing: 0.6 },
  queueChip: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
  },
  queueChipTxt: { fontSize: 11, fontWeight: '800', color: GREEN },
  priorityTitle: { fontSize: 19, fontWeight: '800', color: NAVY, marginTop: 2 },
  prioritySub: { fontSize: 13, color: '#475569', fontWeight: '500' },
  priorityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  priorityLink: { fontSize: 13, fontWeight: '700', color: GREEN },

  sectionBlock: { gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: NAVY },
  actionLink: { fontSize: 13, fontWeight: '700', color: GREEN },

  servicesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 14,
  },
  serviceTile: {
    width: '33.33%',
    alignItems: 'center',
    gap: 7,
  },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceLabel: { fontSize: 12, fontWeight: '700', color: NAVY },

  reminderStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  reminderIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderTitle: { fontSize: 14, fontWeight: '800', color: NAVY },
  reminderSub: { fontSize: 12, color: '#92400E', marginTop: 1 },
  reminderBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  reminderBtnTxt: { fontSize: 12, fontWeight: '800', color: '#B45309' },

  feedCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  feedThumb: { width: 58, height: 58, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  feedTag: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  feedDur: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  feedTitle: { fontSize: 14, fontWeight: '800', color: NAVY, lineHeight: 19 },
  feedSummary: { fontSize: 12, color: '#475569', lineHeight: 17 },

  floatingAi: {
    position: 'absolute',
    right: 16,
    bottom: 14,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NAVY,
    borderWidth: 2,
    borderColor: '#34D399',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  floatingAiText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', marginTop: 1 },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15, 39, 68, 0.55)', justifyContent: 'center', padding: 20 },
  tipModalCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, gap: 12 },
  videoPlayerBox: { height: 140, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 6 },
  videoCap: { color: '#CBD5E1', fontSize: 12, fontWeight: '600' },
  tipModalTitle: { fontSize: 17, fontWeight: '800', color: NAVY },
  tipModalBody: { fontSize: 13, color: '#475569', lineHeight: 20 },
  askAiMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: GREEN,
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 4,
  },
  askAiMoreTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
