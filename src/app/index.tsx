import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import { ComponentProps, useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth-context';
import AiChatScreen from './ai';

type IconName = ComponentProps<typeof Ionicons>['name'];
type ActivityPerson = 'Myself' | 'Mother (75)' | 'Child (7)';

const GREEN = '#057A55';
const NAVY = '#0F2744';

const FAVOURITES: { title: string; icon: IconName; color: string; route: string }[] = [
  { title: 'Appointments', icon: 'calendar-outline', color: '#DC2626', route: '/schedule' },
  { title: 'Payment', icon: 'card-outline', color: '#0284C7', route: '/records?section=bills' },
  { title: 'Medication\nrefill', icon: 'medkit-outline', color: '#D97706', route: '/records?section=prescriptions' },
  { title: 'Lab reports', icon: 'clipboard-outline', color: GREEN, route: '/records?section=labs' },
  { title: 'Vaccination\nrecords', icon: 'shield-checkmark-outline', color: '#0D9488', route: '/records?section=vaccines' },
  { title: 'Hospital\nmap', icon: 'location-outline', color: '#2563EB', route: '/map' },
];

const HEALTH_FEED: {
  id: string; tag: string; isVideo?: boolean; duration: string;
  title: string; summary: string; accent: string; icon: IconName;
}[] = [
  {
    id: '1', tag: 'VIDEO • 2 MIN', isVideo: true, duration: 'Khmer & English',
    title: 'Managing High Blood Pressure for Seniors',
    summary: 'Daily habits for elderly patients: take Amlodipine after breakfast, limit salty fish sauce, and check BP 3 times a week at home or any NSSF clinic.',
    accent: '#057A55', icon: 'play-circle',
  },
  {
    id: '2', tag: 'HEALTH ADVICE', duration: '3 min read',
    title: '7 Benefits of Getting 7–8 Hours of Sleep',
    summary: 'Quality sleep lowers blood pressure, strengthens immunity, stabilizes blood sugar, and improves memory and daily focus.',
    accent: '#0284C7', icon: 'moon-outline',
  },
  {
    id: '3', tag: 'VIDEO • 3 MIN', isVideo: true, duration: 'Parent Guide',
    title: 'Newborn & Child Vaccination Checklist',
    summary: 'Never miss BCG, Hepatitis B, Polio, or DTP doses. All immunisations recorded by MoH hospitals sync automatically into your Child profile.',
    accent: '#7C3AED', icon: 'play-circle',
  },
  {
    id: '4', tag: 'PREVENTION', duration: '2 min read',
    title: 'Protecting Your Lungs: Quit Smoking Support',
    summary: 'Stopping smoking improves lung circulation within weeks and reduces heart risk. Visit any NSSF-partnered health center for free screening.',
    accent: '#D97706', icon: 'heart-outline',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const [person, setPerson] = useState<ActivityPerson>('Myself');
  const [aiOpen, setAiOpen] = useState(false);
  const [selectedTip, setSelectedTip] = useState<(typeof HEALTH_FEED)[number] | null>(null);
  const go = (path: string) => router.push(path as Href);
  const memberParam = person === 'Mother (75)' ? 'mother' : person === 'Child (7)' ? 'child' : 'sokha';
  const goFav = (route: string) => {
    if (route.startsWith('/records?')) {
      go(`${route}&member=${memberParam}`);
    } else {
      go(route);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Minimal Top Header: Small Profile on Left + Name + Lock */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.userLeft} onPress={() => go('/records?member=sokha')} activeOpacity={0.8}>
            <Image source={require('../../assets/images/sokha_avatar.jpg')} style={styles.avatar} />
            <View>
              <Text style={styles.helloSub}>Good morning,</Text>
              <Text style={styles.userName}>Hun Sokha</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.topActions}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => go('/schedule')}>
              <Ionicons name="notifications-outline" size={20} color={NAVY} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={signOut}>
              <Ionicons name="lock-closed-outline" size={18} color={NAVY} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Favourites 3x2 Grid (HealthHub Style) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Favourites</Text>
          <View style={styles.favGrid}>
            {FAVOURITES.map((item) => (
              <TouchableOpacity
                key={item.title}
                style={styles.favCard}
                onPress={() => goFav(item.route)}
                activeOpacity={0.8}>
                <View style={[styles.favIconWrap, { backgroundColor: `${item.color}14` }]}>
                  <Ionicons name={item.icon} size={22} color={item.color} />
                </View>
                <Text style={styles.favTitle}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Viewing activities for: (Care Circle Switcher) */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.subHeading}>Viewing activities for:</Text>
            <TouchableOpacity onPress={() => go('/records')}>
              <Text style={styles.editLink}>Edit</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {(['Myself', 'Mother (75)', 'Child (7)'] as ActivityPerson[]).map((p) => {
              const active = person === p;
              return (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPerson(p)}
                  style={[styles.personChip, active && styles.personChipActive]}>
                  <Ionicons
                    name={p === 'Child (7)' ? 'happy-outline' : 'person-outline'}
                    size={14}
                    color={active ? '#FFFFFF' : GREEN}
                  />
                  <Text style={[styles.personChipTxt, active && { color: '#FFFFFF' }]}>{p}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Needing Your Attention (Horizontal Cards) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Needing Your Attention</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.attnRow}>
            <TouchableOpacity style={styles.attnCard} onPress={() => go('/schedule')} activeOpacity={0.85}>
              <View style={styles.rowBetween}>
                <Text style={styles.attnTitle}>Follow Up{'\n'}Appointment</Text>
                <View style={styles.hospBadge}>
                  <Ionicons name="medical" size={16} color={GREEN} />
                </View>
              </View>
              <Text style={styles.attnSub}>
                {person === 'Mother (75)'
                  ? 'Dr. Chan Dara at Calmette Hospital • 12 Dec, 08:30 AM'
                  : person === 'Child (7)'
                  ? 'DTP / MMR Vaccine due at National Pediatric Hospital'
                  : 'Dr. Chan Dara at Calmette Hospital • Tomorrow, 09:00 AM'}
              </Text>
              <View style={styles.forRow}>
                <Text style={styles.forLabel}>For </Text>
                <Ionicons name="person-outline" size={12} color={GREEN} />
                <Text style={styles.forName}>{person}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.attnCard} onPress={() => go(`/records?section=bills&member=${memberParam}`)} activeOpacity={0.85}>
              <View style={styles.rowBetween}>
                <Text style={styles.attnTitle}>Outstanding{'\n'}Bill / NSSF</Text>
                <View style={[styles.hospBadge, { backgroundColor: '#E0F2FE' }]}>
                  <Ionicons name="card-outline" size={16} color="#0284C7" />
                </View>
              </View>
              <Text style={styles.attnAmount}>
                {person === 'Mother (75)' ? '24,000 KHR' : person === 'Child (7)' ? '18,000 KHR' : '15,600 KHR'}
              </Text>
              <Text style={styles.attnSub}>Pay seamlessly via KHQR / Bakong</Text>
              <View style={styles.forRow}>
                <Text style={styles.forLabel}>For </Text>
                <Ionicons name="person-outline" size={12} color={GREEN} />
                <Text style={styles.forName}>{person}</Text>
              </View>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Scroll Down: Health Advice & Videos */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Health Advice & Videos</Text>
            <TouchableOpacity onPress={() => setAiOpen(true)}>
              <Text style={styles.editLink}>Ask AI</Text>
            </TouchableOpacity>
          </View>

          <View style={{ gap: 10 }}>
            {HEALTH_FEED.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.feedCard}
                onPress={() => setSelectedTip(item)}
                activeOpacity={0.85}>
                <View style={[styles.feedThumb, { backgroundColor: `${item.accent}18` }]}>
                  <Ionicons name={item.icon} size={28} color={item.accent} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.feedTag, { color: item.accent }]}>{item.tag}</Text>
                    <Text style={styles.feedDur}>{item.duration}</Text>
                  </View>
                  <Text style={styles.feedTitle}>{item.title}</Text>
                  <Text style={styles.feedSummary} numberOfLines={2}>{item.summary}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* ABA-Style Floating AI ("Navi") Button */}
      <TouchableOpacity style={styles.floatingAi} onPress={() => setAiOpen(true)} activeOpacity={0.9}>
        <Ionicons name="sparkles" size={18} color="#34D399" />
        <Text style={styles.floatingAiText}>AI</Text>
      </TouchableOpacity>

      {/* Health Advice / Video Preview Modal */}
      <Modal visible={selectedTip !== null} transparent animationType="fade" onRequestClose={() => setSelectedTip(null)}>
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

      {/* AI Health Assistant Modal */}
      <Modal visible={aiOpen} animationType="slide" onRequestClose={() => setAiOpen(false)}>
        <View style={{ flex: 1, backgroundColor: '#F4F8F7' }}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>CamHealth AI</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setAiOpen(false)}>
              <Text style={styles.closeTxt}>Close</Text>
            </TouchableOpacity>
          </View>
          <AiChatScreen />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F3F7F5' },
  scrollContent: { flexGrow: 1, backgroundColor: '#F3F7F5', paddingBottom: 92, gap: 18 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 4,
  },
  userLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: GREEN },
  helloSub: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  userName: { fontSize: 16, fontWeight: '800', color: NAVY },
  topActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2ECE9',
  },

  section: { paddingHorizontal: 18, gap: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: NAVY },
  subHeading: { fontSize: 14, fontWeight: '700', color: NAVY },
  editLink: { fontSize: 13, fontWeight: '700', color: '#0284C7' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },

  favGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  favCard: {
    width: '31.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E6EFEA',
  },
  favIconWrap: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  favTitle: { fontSize: 11.5, fontWeight: '700', color: NAVY, textAlign: 'center', lineHeight: 15 },

  chipRow: { flexDirection: 'row', gap: 8 },
  personChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FFFFFF', paddingHorizontal: 13, paddingVertical: 7,
    borderRadius: 20, borderWidth: 1, borderColor: '#CBD5E1',
  },
  personChipActive: { backgroundColor: GREEN, borderColor: GREEN },
  personChipTxt: { fontSize: 12, fontWeight: '700', color: NAVY },

  attnRow: { flexDirection: 'row', gap: 12, paddingRight: 8 },
  attnCard: {
    width: 235,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E2ECE9',
    gap: 8,
  },
  attnTitle: { fontSize: 15, fontWeight: '800', color: NAVY, lineHeight: 20 },
  hospBadge: {
    width: 34, height: 34, borderRadius: 10, backgroundColor: '#ECFDF5',
    alignItems: 'center', justifyContent: 'center',
  },
  attnAmount: { fontSize: 20, fontWeight: '800', color: GREEN },
  attnSub: { fontSize: 12, color: '#64748B', lineHeight: 17 },
  forRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  forLabel: { fontSize: 12, color: '#64748B' },
  forName: { fontSize: 12, fontWeight: '700', color: GREEN },

  feedCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 13,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2ECE9',
    alignItems: 'center',
  },
  feedThumb: { width: 64, height: 64, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  feedTag: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  feedDur: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  feedTitle: { fontSize: 14, fontWeight: '800', color: NAVY, lineHeight: 19 },
  feedSummary: { fontSize: 12, color: '#475569', lineHeight: 17 },

  floatingAi: {
    position: 'absolute',
    right: 16,
    bottom: 14,
    width: 54,
    height: 54,
    borderRadius: 27,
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
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: GREEN, borderRadius: 12, paddingVertical: 12, marginTop: 4,
  },
  askAiMoreTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },

  modalHeader: {
    backgroundColor: GREEN, paddingHorizontal: 18, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  modalTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  closeBtn: {
    backgroundColor: '#065F46', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 8, borderWidth: 1, borderColor: '#6EE7B7',
  },
  closeTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
