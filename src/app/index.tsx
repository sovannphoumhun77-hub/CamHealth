import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Href, useRouter } from 'expo-router';
import { ComponentProps, useEffect, useState } from 'react';
import { Alert, Image, Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth-context';
import { useLang } from '@/components/language-context';
import {
  ApiAppointment,
  ApiMemberProfile,
  approveHospitalQrConsent,
  fetchAppointments,
  fetchMembers,
} from '@/services/camhealthApi';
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
  const { lang, toggleLang, t } = useLang();
  const [person, setPerson] = useState<ActivityPerson>('Grandma (78)');
  const [aiOpen, setAiOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [scanDone, setScanDone] = useState(false);
  const [bleEnabled, setBleEnabled] = useState(true);
  const [blePairingInfo, setBlePairingInfo] = useState<{
    hospital: string;
    code: string;
    beacon: string;
    role: string;
  } | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [selectedTip, setSelectedTip] = useState<(typeof HEALTH_FEED)[number] | null>(null);
  const [liveMotherVisit, setLiveMotherVisit] = useState<ApiAppointment | null>(null);
  const [liveUser, setLiveUser] = useState<ApiMemberProfile | null>(null);

  useEffect(() => {
    let active = true;
    fetchMembers()
      .then((map) => {
        if (active && map?.sokha) setLiveUser(map.sokha);
      })
      .catch(() => {});
    const sync = () => {
      fetchAppointments()
        .then((rows) => {
          if (!active || !Array.isArray(rows)) return;
          const m = rows.find((r) => r.person === 'Grandma (78)' && r.status !== 'Completed');
          if (m) setLiveMotherVisit(m);
        })
        .catch(() => {});
    };
    sync();
    const tmr = setInterval(sync, 6000);
    return () => {
      active = false;
      clearInterval(tmr);
    };
  }, []);

  const dash = PERSON_DASHBOARD[person];
  const go = (path: string) => router.push(path as Href);
  const goService = (route: string) => {
    if (route.startsWith('/records?')) {
      go(`${route}&member=${dash.memberKey}`);
    } else {
      go(route);
    }
  };

  const serviceLabel = (title: string) => {
    if (lang !== 'km') return title;
    const map: Record<string, string> = {
      Visits: 'ណាត់ពេទ្យ',
      Payment: 'បង់ប្រាក់',
      Refills: 'បើកថ្នាំ',
      'Lab Reports': 'លទ្ធផលឈាម',
      Vaccines: 'វ៉ាក់សាំង',
      Hospitals: 'មន្ទីរពេទ្យ',
    };
    return map[title] ?? title;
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
                <Text style={styles.helloSub}>{t('Good morning,', 'អរុណសួស្តី,')}</Text>
                <View style={styles.nameRow}>
                  <Text style={styles.userName}>
                    {liveUser ? t(liveUser.name, liveUser.khmer || liveUser.name) : t('MAO Socheata', 'ម៉ៅ សុជាតា')}
                  </Text>
                  <View style={styles.nssfTag}>
                    <Text style={styles.nssfTagTxt}>{t('NSSF', 'ប.ស.ស.')}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>

            <View style={styles.topActions}>
              <TouchableOpacity
                style={styles.langPillBtn}
                onPress={toggleLang}
                activeOpacity={0.8}>
                <Text style={styles.langPillTxt}>{lang === 'km' ? 'ខ្មែរ' : 'EN'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerIconBtn}
                onPress={async () => {
                  setScanDone(false);
                  setBlePairingInfo(null);
                  if (Platform.OS !== 'web' && !permission?.granted) {
                    await requestPermission();
                  }
                  setScanOpen(true);
                }}
                accessibilityLabel="Scan Hospital QR">
                <Ionicons name="qr-code-outline" size={19} color="#FFFFFF" />
              </TouchableOpacity>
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
              const label =
                p === 'Myself'
                  ? t('Myself', 'ខ្ញុំផ្ទាល់')
                  : p === 'Grandma (78)'
                    ? t('Mother', 'ម្តាយ')
                    : t('Child', 'កូន');
              return (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPerson(p)}
                  style={[styles.switchPill, active && styles.switchPillActive]}
                  activeOpacity={0.85}>
                  <Text style={[styles.switchTxt, active && styles.switchTxtActive]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Main Body */}
        <View style={styles.body}>
          {/* 1. Primary Focus Card: Hospital Visit Pass / Wellness */}
          <TouchableOpacity
            style={styles.priorityCard}
            onPress={() => go('/schedule')}
            activeOpacity={0.9}>
            <View style={styles.rowBetween}>
              <View style={styles.visitTagPill}>
                <View style={styles.livePulse} />
                <Text style={styles.visitTagTxt}>
                  {person === 'Grandma (78)'
                    ? t('MONTHLY DIABETES VISIT • NSSF FREE', 'ការពិនិត្យទឹកនោមផ្អែមប្រចាំខែ • ប.ស.ស. ឥតគិតថ្លៃ')
                    : person === 'Myself'
                      ? t('WELLNESS STATUS • NO VISIT', 'សុខភាពល្អ • គ្មានការណាត់ជួបពេទ្យ')
                      : t('SCHOOL HEALTH • UP TO DATE', 'សុខភាពកុមារ • វ៉ាក់សាំងគ្រប់គ្រាន់')}
                </Text>
              </View>
              <View style={styles.queueChip}>
                <Text style={styles.queueChipTxt}>
                  {person === 'Grandma (78)'
                    ? t('NSSF Free', 'ប.ស.ស. ០ រៀល')
                    : t('Healthy', 'ល្អប្រសើរ')}
                </Text>
              </View>
            </View>

            <Text style={styles.priorityTitle}>
              {person === 'Grandma (78)'
                ? liveMotherVisit
                  ? `${liveMotherVisit.dateLabel} • ${liveMotherVisit.time}`
                  : t('Sat, 12 Dec • 08:30 AM', 'សៅរ៍ ១២ ធ្នូ • ០៨:៣០ ព្រឹក')
                : person === 'Myself'
                  ? t('All Check-ups Normal', 'ការពិនិត្យសុខភាពធម្មតា')
                  : t('Growth & Vaccines On Track', 'ការលូតលាស់ និងវ៉ាក់សាំងទាន់ពេល')}
            </Text>
            <Text style={styles.prioritySub}>
              {person === 'Grandma (78)'
                ? liveMotherVisit
                  ? `${liveMotherVisit.hospital} • ${liveMotherVisit.specialty} • ${liveMotherVisit.room}`
                  : t('Calmette Hospital • Endocrinology • Room 102', 'មន្ទីរពេទ្យកាល់ម៉ែត • ផ្នែកទឹកនោមផ្អែម • បន្ទប់ ១០២')
                : dash.visitSub}
            </Text>

            {person === 'Grandma (78)' ? (
              <View style={styles.diabetesMiniBar}>
                <Ionicons name="pulse-outline" size={14} color={GREEN} />
                <Text style={styles.diabetesMiniTxt}>
                  {t(
                    'Blood Sugar: 126 mg/dL (Stable) • Monthly Care On Track',
                    'ជាតិស្ករ៖ 126 mg/dL (ធម្មតា) • តាមដានប្រចាំខែទៀងទាត់'
                  )}
                </Text>
              </View>
            ) : null}

            <View style={styles.priorityFooter}>
              <Text style={styles.priorityLink}>
                {t('View Hospital Visit Pass', 'មើលបណ្ណណាត់ជួបមន្ទីរពេទ្យ')}
              </Text>
              <Ionicons name="arrow-forward" size={16} color={GREEN} />
            </View>
          </TouchableOpacity>

          {/* 2. Quick Services Dock (Clean 3x2 inside one unified card) */}
          <View style={styles.sectionBlock}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>{t('Quick Services', 'សេវាកម្មរហ័ស')}</Text>
              <TouchableOpacity onPress={() => go(`/records?member=${dash.memberKey}`)}>
                <Text style={styles.actionLink}>{t('Full Profile', 'ប្រវត្តិរូបពេញ')}</Text>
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
                    <Ionicons name={item.icon} size={28} color={item.color} />
                  </View>
                  <Text style={styles.serviceLabel} numberOfLines={1}>
                    {serviceLabel(item.title)}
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
              <Text style={styles.reminderBtnTxt}>{t('Open', 'បើក')}</Text>
            </View>
          </TouchableOpacity>

          {/* 4. Health Tips & Guides */}
          <View style={styles.sectionBlock}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>{t('Health Tips & Guides', 'គន្លឹះ និងវីដេអូសុខភាព')}</Text>
              <TouchableOpacity onPress={() => setAiOpen(true)}>
                <Text style={styles.actionLink}>{t('Ask CamHealth AI', 'សួរ CamHealth AI')}</Text>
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

      {/* Scan Hospital QR + Bluetooth Proximity Consent Modal (Google Hybrid Style) */}
      <Modal visible={scanOpen} transparent animationType="fade" onRequestClose={() => setScanOpen(false)}>
        <View style={styles.qrBackdrop}>
          <View style={styles.qrCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.qrTitle}>{t('Scan Hospital QR', 'ស្កេន QR មន្ទីរពេទ្យ')}</Text>
              <TouchableOpacity onPress={() => setScanOpen(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Google-Style Bluetooth Proximity Check Strip */}
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.bleBar, !bleEnabled && styles.bleBarOff]}
              onPress={() => setBleEnabled((v) => !v)}>
              <Ionicons
                name={bleEnabled ? 'bluetooth' : 'alert-circle-outline'}
                size={17}
                color={bleEnabled ? '#1D4ED8' : '#B45309'}
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.bleTitle, !bleEnabled && { color: '#B45309' }]}>
                  {bleEnabled
                    ? t('Bluetooth Connected (< 2m)', 'ភ្ជាប់ Bluetooth នៅជិត (< ២ម)')
                    : t('Bluetooth OFF — Turn On Nearby', 'Bluetooth បិទ — សូមបើកនៅជិត')}
                </Text>
                <Text style={styles.bleSub}>
                  {scanDone && blePairingInfo
                    ? `${t('Verified Nearby', 'នៅជិតកុំព្យូទ័រមន្ទីរពេទ្យ')} • ${blePairingInfo.role}`
                    : t('Phone must be near the hospital computer (Tap to toggle)', 'ទូរស័ព្ទត្រូវនៅជិតកុំព្យូទ័រមន្ទីរពេទ្យ')}
                </Text>
              </View>
            </TouchableOpacity>

            {Platform.OS !== 'web' && permission?.granted && !scanDone ? (
              <View style={styles.cameraWrap}>
                <CameraView
                  style={styles.cameraView}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  onBarcodeScanned={async ({ data }) => {
                    if (scanDone) return;
                    if (!bleEnabled) {
                      Alert.alert(
                        t('Bluetooth Proximity Required', 'ត្រូវការ Bluetooth នៅជិតឧបករណ៍'),
                        t(
                          'Remote QR access is blocked. Turn ON Bluetooth and stand near the hospital desk.',
                          'មិនអាចអនុញ្ញាតពីចម្ងាយបានទេ។ សូមបើក Bluetooth នៅជិតតុមន្ទីរពេទ្យ។'
                        )
                      );
                      return;
                    }
                    setScanDone(true);
                    const parts = String(data || '').split('|');
                    const hosp = parts[1] || '7 Makara Hospital';
                    const code = parts[2] || String(data || 'CAMDX-QR');
                    const beacon = parts[3] || 'BLE-DESK';
                    const role = parts[4] || 'Doctor';
                    setBlePairingInfo({ hospital: hosp, code, beacon, role });
                    try {
                      await approveHospitalQrConsent(hosp, `${code} • BLE ${beacon} (${role})`);
                    } catch {
                      // Keep UX smooth even if offline
                    }
                    Alert.alert(
                      t('QR + Bluetooth Verified ✓', 'បានផ្ទៀងផ្ទាត់ QR + Bluetooth ✓'),
                      `${hosp} • ${role} (${beacon})`
                    );
                  }}
                />
              </View>
            ) : (
              <View style={styles.qrFrame}>
                <Ionicons
                  name={scanDone ? 'checkmark-circle' : 'qr-code-outline'}
                  size={78}
                  color={scanDone ? '#057A55' : '#0F2744'}
                />
                <Text style={styles.qrHint}>
                  {scanDone
                    ? t('Access Approved ✓ (15 min)', 'បានអនុញ្ញាត ✓ (១៥ នាទី)')
                    : Platform.OS !== 'web' && !permission?.granted
                      ? t('Camera permission needed', 'ត្រូវការសិទ្ធិកាមេរ៉ា')
                      : t('Point camera at Hospital QR & stay nearby', 'តម្រង់កាមេរ៉ាទៅ QR មន្ទីរពេទ្យ')}
                </Text>
                {scanDone && blePairingInfo ? (
                  <Text style={styles.bleVerifiedDetail}>
                    {`${blePairingInfo.hospital} • ${blePairingInfo.role} • ${blePairingInfo.beacon}`}
                  </Text>
                ) : null}
              </View>
            )}

            {Platform.OS !== 'web' && !permission?.granted && !scanDone ? (
              <TouchableOpacity style={styles.qrApproveBtn} onPress={requestPermission}>
                <Text style={styles.qrApproveTxt}>{t('Enable Camera', 'បើកកាមេរ៉ា')}</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.qrApproveBtn, !bleEnabled && !scanDone && { backgroundColor: '#94A3B8' }]}
                onPress={async () => {
                  if (scanDone) {
                    setScanOpen(false);
                    return;
                  }
                  if (!bleEnabled) {
                    Alert.alert(
                      t('Bluetooth Proximity Required', 'ត្រូវការ Bluetooth នៅជិតឧបករណ៍'),
                      t('Turn ON Bluetooth proximity above to verify your phone is near the hospital desk.', 'សូមបើក Bluetooth ខាងលើជាមុនសិន។')
                    );
                    return;
                  }
                  setScanDone(true);
                  setBlePairingInfo({
                    hospital: 'CamHealth Hospital',
                    code: 'CAMDX-LIVE',
                    beacon: 'BLE-7M-NEARBY',
                    role: 'Doctor',
                  });
                  try {
                    await approveHospitalQrConsent('CamHealth Hospital', 'CAMDX-LIVE • BLE Proximity (Doctor)');
                  } catch {
                    // Offline fallback
                  }
                }}>
                <Text style={styles.qrApproveTxt}>
                  {scanDone
                    ? t('Done', 'រួចរាល់')
                    : t('Approve Access (15 min)', 'អនុញ្ញាតឱ្យមើល (១៥ នាទី)')}
                </Text>
              </TouchableOpacity>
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
  qrBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  qrCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  qrTitle: { fontSize: 17, fontWeight: '800', color: NAVY },
  qrSub: { fontSize: 13, color: '#475569', lineHeight: 19 },
  qrFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 22,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: GREEN,
    backgroundColor: '#ECFDF5',
    gap: 8,
  },
  qrHint: { fontSize: 12.5, fontWeight: '700', color: GREEN },
  cameraWrap: {
    height: 250,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#0F172A',
  },
  cameraView: { flex: 1 },
  qrApproveBtn: {
    backgroundColor: GREEN,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  qrApproveTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  bleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  bleBarOff: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  bleTitle: { fontSize: 12.5, fontWeight: '800', color: '#1D4ED8' },
  bleSub: { fontSize: 11, color: '#475569', marginTop: 1 },
  bleVerifiedDetail: { fontSize: 11.5, fontWeight: '700', color: '#1D4ED8', marginTop: 2 },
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

  topActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  langPillBtn: {
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  langPillTxt: { fontSize: 12, fontWeight: '800', color: DEEP_GREEN },
  diabetesMiniBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 8,
  },
  diabetesMiniTxt: { fontSize: 11, fontWeight: '700', color: DEEP_GREEN, flex: 1 },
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
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
  },
  serviceTile: {
    width: '33.33%',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 4,
  },
  serviceIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceLabel: { fontSize: 13.5, fontWeight: '700', color: NAVY, textAlign: 'center' },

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
