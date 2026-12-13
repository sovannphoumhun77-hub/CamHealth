import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLang } from '@/components/language-context';
import {
  ApiAppointment,
  createAppointment,
  fetchAppointmentMessages,
  fetchAppointments,
  fetchHospitals,
  sendAppointmentMessage,
  toggleAppointmentCheckIn,
} from '@/services/camhealthApi';

const GREEN = '#057A55';
const DEEP_GREEN = '#064E3B';
const NAVY = '#0F2744';

type Tab = 'Scheduled' | 'History';
type Person = 'Me' | 'Grandma (78)' | 'Dara (7)';

type Visit = {
  id: string;
  dateLabel: string;
  time: string;
  status: 'Confirmed' | 'Doctor Updated' | 'Completed' | 'Missed';
  doctor: string;
  specialty: string;
  hospital: string;
  room: string;
  nssfFree: boolean;
  feeText: string;
  note?: string;
  person: Person;
};

const CARE_CIRCLE: { id: Person; name: string; tag: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'Me', name: 'MAO Socheata', tag: 'NSSF Member', icon: 'person' },
  { id: 'Grandma (78)', name: 'PICH Sreyneang', tag: 'Mother • NSSF', icon: 'heart' },
  { id: 'Dara (7)', name: 'MAO Raksmey', tag: 'Child • NSSF', icon: 'happy' },
];

const CLINIC_CHOICES = [
  {
    hospital: 'Calmette Hospital',
    doctor: 'Dr. Chan Dara',
    specialty: 'Cardiology',
    room: 'Building B • Room 204',
    nssfFree: true,
    regularFee: '40,000 KHR',
    finalFee: '0 KHR (Free)',
    waitEst: '~15 min wait',
  },
  {
    hospital: 'Khmer-Soviet Hospital',
    doctor: 'Dr. Mey Pisey',
    specialty: 'General Care',
    room: 'Building A • Room 108',
    nssfFree: true,
    regularFee: '35,000 KHR',
    finalFee: '0 KHR (Free)',
    waitEst: '~20 min wait',
  },
  {
    hospital: 'National Pediatric',
    doctor: 'Dr. Sokunthea',
    specialty: 'Pediatrics',
    room: 'Wing C • Room 3',
    nssfFree: true,
    regularFee: '30,000 KHR',
    finalFee: '0 KHR (Free)',
    waitEst: '~10 min wait',
  },
  {
    hospital: '7 Makara referral hospital',
    doctor: 'Dr. MoH Specialist',
    specialty: 'Referral Care',
    room: 'Building A • Suite 2',
    nssfFree: true,
    regularFee: '35,000 KHR',
    finalFee: '0 KHR (Free)',
    waitEst: '~15 min wait',
  },
];

const DAY_SLOTS = [
  'Sun, 13 Dec',
  'Mon, 14 Dec',
  'Tue, 15 Dec',
  'Wed, 16 Dec',
  'Thu, 17 Dec',
  'Fri, 18 Dec',
  'Sat, 19 Dec',
];
const TIME_SLOTS = [
  '07:30 AM',
  '08:30 AM',
  '09:30 AM',
  '10:30 AM',
  '01:30 PM',
  '02:30 PM',
  '03:30 PM',
  '04:30 PM',
];

const INITIAL_VISITS: Visit[] = [
  {
    id: '2',
    dateLabel: 'Sat, 12 Dec 2026',
    time: '08:30 AM',
    status: 'Confirmed',
    doctor: 'Dr. Chan Dara',
    specialty: 'Endocrinology (Diabetes)',
    hospital: 'Calmette Hospital',
    room: 'Ground Floor • Room 102',
    nssfFree: true,
    feeText: '0 KHR • NSSF',
    note: 'Fast 8 hours before morning blood test',
    person: 'Grandma (78)',
  },
  {
    id: '3',
    dateLabel: 'Mon, 14 Dec 2026',
    time: '10:30 AM',
    status: 'Doctor Updated',
    doctor: 'Dr. Mey Pisey',
    specialty: 'General Medicine',
    hospital: 'Khmer-Soviet Hospital',
    room: 'Building A • Room 108',
    nssfFree: true,
    feeText: '0 KHR • NSSF',
    note: 'Time updated by clinic from 12 Dec',
    person: 'Grandma (78)',
  },
  {
    id: '5',
    dateLabel: 'Tue, 10 Nov 2026',
    time: '08:30 AM',
    status: 'Completed',
    doctor: 'Dr. Chan Dara',
    specialty: 'Endocrinology (Diabetes)',
    hospital: 'Calmette Hospital',
    room: 'Ground Floor • Room 102',
    nssfFree: true,
    feeText: 'Paid 0 KHR',
    person: 'Grandma (78)',
  },
];

export default function ScheduleScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useLang();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [clinicChoices, setClinicChoices] = useState(CLINIC_CHOICES);
  const [person, setPerson] = useState<Person>('Grandma (78)');
  const [tab, setTab] = useState<Tab>('Scheduled');
  const [checkedIn, setCheckedIn] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);

  const mapApiVisit = (a: ApiAppointment): Visit => ({
    id: String(a.id),
    dateLabel: a.dateLabel,
    time: a.time,
    status: (a.status as Visit['status']) || 'Confirmed',
    doctor: a.doctor,
    specialty: a.specialty,
    hospital: a.hospital,
    room: a.room,
    nssfFree: a.nssfFree,
    feeText: a.feeText || (a.nssfFree ? '0 KHR • NSSF' : 'Paid'),
    note: a.note,
    person: (a.person === 'Me' || a.person === 'Grandma (78)' || a.person === 'Dara (7)'
      ? a.person
      : 'Me') as Person,
  });

  useEffect(() => {
    let active = true;
    fetchHospitals()
      .then((hs) => {
        if (active && Array.isArray(hs) && hs.length > 0) {
          const nssfOnly = hs.filter((h) => h.nssfFree !== false);
          setClinicChoices(
            (nssfOnly.length > 0 ? nssfOnly : hs).map((h) => ({
              hospitalId: h.id,
              hospital: h.name,
              doctor: h.doctor,
              specialty: h.specialty,
              room: h.room,
              nssfFree: h.nssfFree,
              regularFee: h.finalFee,
              finalFee: h.finalFee,
              waitEst: h.waitTime,
            }))
          );
        }
      })
      .catch(() => {});

    const sync = async () => {
      try {
        const rows = await fetchAppointments();
        if (active && Array.isArray(rows)) {
          setVisits(rows.map(mapApiVisit));
          const motherRow = rows.find((r) => r.person === 'Grandma (78)' && r.status === 'Confirmed');
          if (motherRow) setCheckedIn(Boolean(motherRow.checkedIn));
        }
      } catch {
        // Keep empty or existing state if backend unreachable
      }
    };
    sync();
    const timer = setInterval(sync, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const [chatDoctor, setChatDoctor] = useState<string | null>(null);
  const [chatVisitId, setChatVisitId] = useState<number | null>(null);
  const [msgInput, setMsgInput] = useState('');
  const [messages, setMessages] = useState<{ from: 'doc' | 'me'; text: string }[]>([]);

  const [bookOpen, setBookOpen] = useState(false);
  const [clinicIdx, setClinicIdx] = useState(0);
  const [dayIdx, setDayIdx] = useState(0);
  const [timeIdx, setTimeIdx] = useState(0);
  const [reason, setReason] = useState('');

  const activePerson = CARE_CIRCLE.find((c) => c.id === person) ?? CARE_CIRCLE[0];
  const chosenClinic = clinicChoices[clinicIdx] ?? clinicChoices[0];

  const list = visits.filter((v) => {
    if (v.person !== person) return false;
    if (tab === 'Scheduled') return v.status === 'Confirmed' || v.status === 'Doctor Updated';
    return v.status === 'Completed' || v.status === 'Missed';
  });

  const sendMsg = async () => {
    const t = msgInput.trim();
    if (!t) return;
    setMsgInput('');
    setMessages((prev) => [...prev, { from: 'me', text: t }]);
    if (chatVisitId !== null) {
      try {
        const updated = await sendAppointmentMessage(chatVisitId, t);
        if (Array.isArray(updated) && updated.length > 0) {
          setMessages(updated.map((m) => ({ from: m.sender === 'me' ? 'me' : 'doc', text: m.text })));
          return;
        }
      } catch {
        // Fallback if offline
      }
    }
    setMessages((prev) => [
      ...prev,
      { from: 'doc', text: 'Thank you! Our clinic desk has received your message.' },
    ]);
  };

  const confirmVisit = async () => {
    const fallbackVisit: Visit = {
      id: String(Date.now()),
      dateLabel: DAY_SLOTS[dayIdx],
      time: TIME_SLOTS[timeIdx],
      status: 'Confirmed',
      doctor: chosenClinic.doctor,
      specialty: chosenClinic.specialty,
      hospital: chosenClinic.hospital,
      room: chosenClinic.room,
      nssfFree: chosenClinic.nssfFree,
      feeText: chosenClinic.nssfFree ? '0 KHR • NSSF' : chosenClinic.finalFee,
      note: reason.trim() || undefined,
      person,
    };

    let savedVisit = fallbackVisit;
    let syncedToWeb = false;
    try {
      const created = await createAppointment({
        person,
        hospitalId: (chosenClinic as any).hospitalId,
        hospital: chosenClinic.hospital,
        dateLabel: DAY_SLOTS[dayIdx],
        time: TIME_SLOTS[timeIdx],
        note: reason.trim() || undefined,
      });
      savedVisit = mapApiVisit(created);
      syncedToWeb = true;
    } catch {
      // Offline fallback keeps local visit
    }

    setVisits((prev) => [savedVisit, ...prev]);
    setTab('Scheduled');
    setBookOpen(false);
    setReason('');
    Alert.alert(
      t('Visit Confirmed', 'បានបញ្ជាក់ការណាត់ជួប'),
      `${savedVisit.hospital} (${savedVisit.doctor})\n${DAY_SLOTS[dayIdx]} • ${TIME_SLOTS[timeIdx]}\nFee: ${chosenClinic.finalFee}${syncedToWeb ? '\n✓ Synced to Hospital & MoH Web Portal' : ''}`
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Top Emerald Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>{t('Hospital Visits', 'ការណាត់ជួបមន្ទីរពេទ្យ')}</Text>
          <Text style={styles.headerSub}>
            {t('APPOINTMENT PASS • NSSF FREE', 'បណ្ណណាត់ជួប • ប.ស.ស. ឥតគិតថ្លៃ')}
          </Text>
        </View>
        <TouchableOpacity style={styles.bookHeaderBtn} onPress={() => setBookOpen(true)}>
          <Ionicons name="add" size={18} color={DEEP_GREEN} />
          <Text style={styles.bookHeaderTxt}>{t('Book Visit', 'កក់ពេទ្យ')}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        {/* Care Circle Selector Pills */}
        <ScrollView
          horizontal
          style={{ flexGrow: 0 }}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.circleRow}>
          {CARE_CIRCLE.map((c) => {
            const active = c.id === person;
            const cName =
              c.id === 'Me'
                ? t('Me', 'ខ្ញុំផ្ទាល់')
                : c.id === 'Grandma (78)'
                  ? t('Mother', 'ម្តាយ')
                  : t('Child', 'កូន');
            const cTag =
              c.id === 'Me'
                ? t('NSSF Member', 'សមាជិក ប.ស.ស.')
                : c.id === 'Grandma (78)'
                  ? t('Senior 65+ • NSSF', 'មនុស្សចាស់ ៦៥+ • ប.ស.ស.')
                  : t('Child • NSSF', 'កុមារ • ប.ស.ស.');
            return (
              <TouchableOpacity
                key={c.id}
                style={[styles.circlePill, active && styles.circlePillActive]}
                onPress={() => setPerson(c.id)}>
                <View style={[styles.circleAvatar, active && styles.circleAvatarActive]}>
                  <Ionicons name={c.icon} size={15} color={active ? '#FFFFFF' : GREEN} />
                </View>
                <View>
                  <Text style={[styles.circleName, active && { color: '#FFFFFF' }]}>{cName}</Text>
                  <Text style={[styles.circleTag, active && { color: '#D1FAE5' }]}>{cTag}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Clean Hospital Visit Pass (Grandma Only • No Queue Number) */}
        {person === 'Grandma (78)' ? (
          <View style={styles.ticketCard}>
            <View style={styles.ticketTop}>
              <View style={styles.rowGap}>
                <View style={styles.liveDot} />
                <Text style={styles.ticketKicker}>
                  {t('NEXT HOSPITAL VISIT', 'ការណាត់ជួបមន្ទីរពេទ្យបន្ទាប់')}
                </Text>
              </View>
              <View style={styles.nssfPassPill}>
                <Ionicons name="shield-checkmark" size={12} color="#166534" />
                <Text style={styles.nssfPassTxt}>{t('NSSF Free • 0 KHR', 'ប.ស.ស. ០ រៀល')}</Text>
              </View>
            </View>

            {/* Clear Date & Time Highlight */}
            <View style={styles.passDateTimeRow}>
              <View style={styles.passInfoBox}>
                <Text style={styles.passLabel}>{t('DATE', 'កាលបរិច្ឆេទ')}</Text>
                <Text style={styles.passValueBig}>{t('Sat, 12 Dec 2026', 'សៅរ៍ ១២ ធ្នូ ២០២៦')}</Text>
              </View>
              <View style={styles.passDivider} />
              <View style={styles.passInfoBox}>
                <Text style={styles.passLabel}>{t('TIME', 'ម៉ោង')}</Text>
                <Text style={styles.passValueBig}>{t('08:30 AM', '០៨:៣០ ព្រឹក')}</Text>
              </View>
            </View>

            {/* Hospital, Department, Room, Doctor */}
            <View style={styles.passDetailGrid}>
              <View style={styles.passDetailItem}>
                <Ionicons name="business-outline" size={15} color={GREEN} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.detailLabel}>{t('HOSPITAL', 'មន្ទីរពេទ្យ')}</Text>
                  <Text style={styles.detailValue}>{t('Calmette Hospital', 'មន្ទីរពេទ្យកាល់ម៉ែត')}</Text>
                </View>
              </View>
              <View style={styles.passDetailItem}>
                <Ionicons name="medkit-outline" size={15} color={GREEN} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.detailLabel}>{t('DEPARTMENT', 'ផ្នែក')}</Text>
                  <Text style={styles.detailValue}>{t('Endocrinology (Diabetes)', 'ផ្នែកទឹកនោមផ្អែម')}</Text>
                </View>
              </View>
              <View style={styles.passDetailItem}>
                <Ionicons name="location-outline" size={15} color={GREEN} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.detailLabel}>{t('ROOM', 'បន្ទប់')}</Text>
                  <Text style={styles.detailValue}>{t('Ground Floor • Room 102', 'ជាន់ផ្ទាល់ដី • បន្ទប់ ១០២')}</Text>
                </View>
              </View>
              <View style={styles.passDetailItem}>
                <Ionicons name="person-outline" size={15} color={GREEN} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.detailLabel}>{t('DOCTOR', 'វេជ្ជបណ្ឌិត')}</Text>
                  <Text style={styles.detailValue}>{t('Dr. Chan Dara', 'វេជ្ជ. ចាន់ តារា')}</Text>
                </View>
              </View>
            </View>

            {/* 3-Tier Digital Referral Strip (HSP4 Strategy 8.1-8.2) */}
            <View style={styles.referralBanner}>
              <Ionicons name="git-branch-outline" size={14} color="#0369A1" />
              <Text style={styles.referralBannerTxt}>
                {t(
                  'Digital Referral: Tuol Tom Poung Health Center → Calmette Hospital',
                  'លិខិតបញ្ជូនឌីជីថល៖ មណ្ឌលសុខភាពទួលទំពូង → មន្ទីរពេទ្យកាល់ម៉ែត'
                )}
              </Text>
            </View>

            {/* Check-in & 3-Step Visual Journey */}
            <View style={styles.ticketMain}>
              <View style={styles.stepRowCompact}>
                <View style={styles.stepItem}>
                  <View style={[styles.stepDot, styles.stepDotDone]} />
                  <Text style={styles.stepTxt}>{t('NSSF Verified', 'ប.ស.ស. ត្រឹមត្រូវ')}</Text>
                </View>
                <Ionicons name="chevron-forward" size={12} color="#94A3B8" />
                <View style={styles.stepItem}>
                  <View style={[styles.stepDot, checkedIn ? styles.stepDotDone : styles.stepDotActive]} />
                  <Text style={styles.stepTxt}>
                    {checkedIn ? t('Checked In', 'បានចុះឈ្មោះ') : t('Arriving', 'កំពុងមក')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={12} color="#94A3B8" />
                <View style={styles.stepItem}>
                  <View style={styles.stepDot} />
                  <Text style={styles.stepTxt}>{t('Meet Doctor', 'ជួបពេទ្យ')}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.checkInPill, checkedIn && styles.checkInDone]}
                onPress={async () => {
                  const next = !checkedIn;
                  setCheckedIn(next);
                  const motherAppt = visits.find(
                    (v) => v.person === 'Grandma (78)' && v.status === 'Confirmed'
                  );
                  const numId = motherAppt ? Number(motherAppt.id) : NaN;
                  if (!Number.isNaN(numId)) {
                    try {
                      await toggleAppointmentCheckIn(numId, next);
                    } catch {
                      // Ignore offline check-in error
                    }
                  }
                }}>
                <Ionicons
                  name={checkedIn ? 'checkmark-circle' : 'qr-code-outline'}
                  size={15}
                  color={checkedIn ? GREEN : '#FFFFFF'}
                />
                <Text style={[styles.checkInTxt, checkedIn && { color: GREEN }]}>
                  {checkedIn ? t('Checked In', 'បានចុះឈ្មោះ') : t('Check In', 'ចុះឈ្មោះចូល')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.noVisitBanner}>
            <View style={styles.noVisitIcon}>
              <Ionicons name="checkmark-circle" size={22} color={GREEN} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.noVisitTitle}>
                {t('No Hospital Visit Needed', 'មិនមានការណាត់ជួបមន្ទីរពេទ្យទេ')}
              </Text>
              <Text style={styles.noVisitSub}>
                {t(
                  `${activePerson.name} has no upcoming hospital appointments. Switch to Grandma (78) to view her visit pass.`,
                  `${activePerson.name} មិនមានការណាត់ជួបមន្ទីរពេទ្យទេ។ សូមជ្រើសរើស លោកយាយ (៧៨) ដើម្បីមើលបណ្ណណាត់ជួប។`
                )}
              </Text>
            </View>
          </View>
        )}

        {/* Clean 2-Tab Switcher */}
        <View style={styles.segWrap}>
          {(['Scheduled', 'History'] as Tab[]).map((t) => {
            const active = tab === t;
            return (
              <TouchableOpacity
                key={t}
                style={[styles.segBtn, active && styles.segBtnActive]}
                onPress={() => setTab(t)}>
                <Text style={[styles.segTxt, active && styles.segTxtActive]}>{t}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Visit Cards */}
        {list.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="calendar-outline" size={30} color="#94A3B8" />
            <Text style={styles.emptyTxt}>No {tab.toLowerCase()} visits for {activePerson.name}</Text>
          </View>
        ) : (
          list.map((v) => {
            const isUpdated = v.status === 'Doctor Updated';
            const isMissed = v.status === 'Missed';
            return (
              <View key={v.id} style={styles.visitCard}>
                <View style={styles.rowBetween}>
                  <View style={styles.datePill}>
                    <Ionicons name="time-outline" size={13} color={GREEN} />
                    <Text style={styles.datePillTxt}>
                      {v.dateLabel} • {v.time}
                    </Text>
                  </View>
                  <View
                    style={
                      isUpdated
                        ? styles.blueBadge
                        : isMissed
                          ? styles.redBadge
                          : styles.greenBadge
                    }>
                    <Text
                      style={
                        isUpdated
                          ? styles.blueBadgeTxt
                          : isMissed
                            ? styles.redBadgeTxt
                            : styles.greenBadgeTxt
                      }>
                      {v.status}
                    </Text>
                  </View>
                </View>

                <View style={styles.visitBody}>
                  <Text style={styles.docTitle}>{v.doctor}</Text>
                  <View style={styles.visitMetaGrid}>
                    <View style={styles.visitMetaItem}>
                      <Text style={styles.metaLabel}>HOSPITAL</Text>
                      <Text style={styles.metaValue}>{v.hospital}</Text>
                    </View>
                    <View style={styles.visitMetaItem}>
                      <Text style={styles.metaLabel}>DEPARTMENT</Text>
                      <Text style={styles.metaValue}>{v.specialty}</Text>
                    </View>
                    <View style={styles.visitMetaItem}>
                      <Text style={styles.metaLabel}>ROOM</Text>
                      <Text style={styles.metaValue}>{v.room}</Text>
                    </View>
                    <View style={styles.visitMetaItem}>
                      <Text style={styles.metaLabel}>TIME</Text>
                      <Text style={styles.metaValue}>{v.time}</Text>
                    </View>
                  </View>
                </View>

                {v.note ? (
                  <View style={styles.noteStrip}>
                    <Ionicons name="information-circle-outline" size={14} color="#B45309" />
                    <Text style={styles.noteStripTxt}>{v.note}</Text>
                  </View>
                ) : null}

                <View style={styles.visitFooter}>
                  <View style={v.nssfFree ? styles.freeTag : styles.paidTag}>
                    <Ionicons
                      name={v.nssfFree ? 'checkmark-circle' : 'card-outline'}
                      size={13}
                      color={v.nssfFree ? '#166534' : '#92400E'}
                    />
                    <Text style={v.nssfFree ? styles.freeTagTxt : styles.paidTagTxt}>
                      {v.feeText}
                    </Text>
                  </View>

                  <View style={styles.rowGap}>
                    <TouchableOpacity
                      style={styles.msgPillBtn}
                      onPress={async () => {
                        setChatDoctor(v.doctor);
                        const numId = Number(v.id);
                        setChatVisitId(Number.isNaN(numId) ? null : numId);
                        setMessages([
                          {
                            from: 'doc',
                            text: `Hello, this is ${v.doctor}'s desk at ${v.hospital}. How can we assist you?`,
                          },
                        ]);
                        if (!Number.isNaN(numId)) {
                          try {
                            const history = await fetchAppointmentMessages(numId);
                            if (Array.isArray(history) && history.length > 0) {
                              setMessages(history.map((m) => ({ from: m.sender === 'me' ? 'me' : 'doc', text: m.text })));
                            }
                          } catch {
                            // Keep greeting fallback
                          }
                        }
                      }}>
                      <Ionicons name="chatbubble-ellipses-outline" size={14} color={GREEN} />
                      <Text style={styles.msgPillTxt}>Message</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.calMiniBtn}
                      onPress={() =>
                        Alert.alert('Saved to Calendar', `${v.doctor} • ${v.dateLabel} at ${v.time}`)
                      }>
                      <Ionicons name="calendar-outline" size={16} color={NAVY} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })
        )}

        {/* Khmer Voice Alert Switch */}
        <View style={styles.voiceRowCard}>
          <View style={styles.voiceIcon}>
            <Ionicons name="volume-high-outline" size={18} color={GREEN} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.voiceTitle}>Khmer Voice Queue Alerts</Text>
            <Text style={styles.voiceSub}>Speaks aloud when 3 patients remain before your turn</Text>
          </View>
          <Switch value={voiceOn} onValueChange={setVoiceOn} trackColor={{ true: GREEN }} />
        </View>
      </ScrollView>

      {/* Message Doctor Modal */}
      <Modal visible={chatDoctor !== null} animationType="slide" onRequestClose={() => setChatDoctor(null)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F3F7F5' }} edges={['top']}>
          <View style={styles.modalBar}>
            <Text style={styles.modalBarTitle}>{chatDoctor}</Text>
            <TouchableOpacity onPress={() => setChatDoctor(null)}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 10, flexGrow: 1 }}>
            {messages.map((m, i) => (
              <View key={i} style={m.from === 'me' ? styles.meBubble : styles.docBubble}>
                <Text style={m.from === 'me' ? styles.meTxt : styles.docTxt}>{m.text}</Text>
              </View>
            ))}
          </ScrollView>
          <View style={[styles.chatInputBar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
            <TextInput
              value={msgInput}
              onChangeText={setMsgInput}
              placeholder="Ask the clinic or doctor..."
              placeholderTextColor="#64748B"
              style={styles.chatInput}
            />
            <TouchableOpacity style={styles.chatSendBtn} onPress={sendMsg}>
              <Ionicons name="send" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Book Visit Modal */}
      <Modal visible={bookOpen} animationType="slide" onRequestClose={() => setBookOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: GREEN }} edges={['top']}>
          <View style={styles.modalBar}>
            <TouchableOpacity onPress={() => setBookOpen(false)} hitSlop={10}>
              <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.modalBarTitle}>Book Doctor Visit</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView
            style={{ flex: 1, backgroundColor: '#F4F7F6' }}
            contentContainerStyle={styles.bookBody}>
            <View style={styles.patientStrip}>
              <Ionicons name="shield-checkmark" size={18} color={GREEN} />
              <Text style={styles.patientStripTxt}>
                Patient: {activePerson.name} • {activePerson.tag}
              </Text>
            </View>

            <Text style={styles.secLabel}>Choose Hospital & Doctor</Text>
            <View style={{ gap: 8 }}>
              {clinicChoices.map((c, idx) => {
                const active = idx === clinicIdx;
                return (
                  <TouchableOpacity
                    key={c.hospital}
                    style={[styles.clinicCard, active && styles.clinicCardActive]}
                    onPress={() => setClinicIdx(idx)}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.clinicTitle, active && { color: GREEN }]}>{c.hospital}</Text>
                      <View style={c.nssfFree ? styles.freeTag : styles.paidTag}>
                        <Text style={c.nssfFree ? styles.freeTagTxt : styles.paidTagTxt}>
                          {c.nssfFree ? 'FREE • NSSF' : c.finalFee}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.clinicMeta}>
                      {c.doctor} ({c.specialty}) • {c.waitEst}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.secLabel}>Select Day</Text>
            <View style={styles.chipWrap}>
              {DAY_SLOTS.map((d, i) => {
                const active = i === dayIdx;
                return (
                  <TouchableOpacity
                    key={d}
                    style={[styles.slotChip, active && styles.slotChipActive]}
                    onPress={() => setDayIdx(i)}>
                    <Text style={[styles.slotTxt, active && { color: '#FFFFFF' }]}>{d}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.secLabel}>Select Time</Text>
            <View style={styles.chipWrap}>
              {TIME_SLOTS.map((t, i) => {
                const active = i === timeIdx;
                return (
                  <TouchableOpacity
                    key={t}
                    style={[styles.slotChip, active && styles.slotChipActive]}
                    onPress={() => setTimeIdx(i)}>
                    <Text style={[styles.slotTxt, active && { color: '#FFFFFF' }]}>{t}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.secLabel}>Note for Doctor (Optional)</Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              style={styles.noteInput}
              placeholder="e.g., Blood pressure check-up or refill"
              placeholderTextColor="#94A3B8"
            />
          </ScrollView>

          {/* Bottom Fee & Confirm Bar */}
          <View style={[styles.bookFooter, { paddingBottom: Math.max(insets.bottom, 14) }]}>
            <View>
              <Text style={styles.footerLabel}>
                {chosenClinic.nssfFree ? `Standard ${chosenClinic.regularFee} waived` : 'Clinic Consultation'}
              </Text>
              <Text style={[styles.footerPrice, !chosenClinic.nssfFree && { color: NAVY }]}>
                {chosenClinic.finalFee}
              </Text>
            </View>
            <TouchableOpacity style={styles.confirmBtn} onPress={confirmVisit}>
              <Text style={styles.confirmBtnTxt}>Confirm Visit</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: GREEN },
  header: {
    backgroundColor: GREEN,
    paddingHorizontal: 18,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  headerSub: { fontSize: 10, fontWeight: '700', color: '#D1FAE5', letterSpacing: 0.7, marginTop: 2 },
  bookHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  bookHeaderTxt: { fontSize: 12, fontWeight: '800', color: DEEP_GREEN },

  scrollBody: { flexGrow: 1, backgroundColor: '#F3F7F5', padding: 16, gap: 14, paddingBottom: 30 },

  circleRow: { gap: 10 },
  circlePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  circlePillActive: { backgroundColor: GREEN, borderColor: GREEN },
  circleAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleAvatarActive: { backgroundColor: '#046C4E' },
  circleName: { fontSize: 13, fontWeight: '800', color: NAVY },
  circleTag: { fontSize: 10, fontWeight: '600', color: '#64748B' },

  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 12,
    shadowColor: '#057A55',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  ticketTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10B981' },
  ticketKicker: { fontSize: 10, fontWeight: '800', color: GREEN, letterSpacing: 0.6 },
  nssfPassPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  nssfPassTxt: { fontSize: 10, fontWeight: '800', color: '#166534' },
  ticketMain: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  passDateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  passInfoBox: { flex: 1 },
  passDivider: { width: 1, height: 28, backgroundColor: '#A7F3D0', marginHorizontal: 12 },
  passLabel: { fontSize: 10, fontWeight: '800', color: GREEN, letterSpacing: 0.6 },
  passValueBig: { fontSize: 15, fontWeight: '800', color: NAVY, marginTop: 2 },
  passDetailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
  },
  passDetailItem: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },
  detailLabel: { fontSize: 9, fontWeight: '800', color: '#64748B', letterSpacing: 0.5 },
  detailValue: { fontSize: 12, fontWeight: '700', color: NAVY, marginTop: 1 },
  stepRowCompact: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  noVisitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  noVisitIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noVisitTitle: { fontSize: 14, fontWeight: '800', color: NAVY },
  noVisitSub: { fontSize: 12, color: '#64748B', marginTop: 2, lineHeight: 17 },
  referralBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E0F2FE',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  referralBannerTxt: { fontSize: 11, fontWeight: '700', color: '#0369A1', flex: 1 },
  checkInPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: GREEN,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  checkInDone: { backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: GREEN },
  checkInTxt: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },

  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  stepItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#CBD5E1' },
  stepDotDone: { backgroundColor: GREEN },
  stepDotActive: { backgroundColor: '#F59E0B' },
  stepTxt: { fontSize: 11, fontWeight: '700', color: '#334155' },
  stepLine: { flex: 1, height: 1.5, backgroundColor: '#CBD5E1', marginHorizontal: 6 },

  segWrap: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    padding: 3,
  },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  segBtnActive: { backgroundColor: '#FFFFFF' },
  segTxt: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  segTxtActive: { color: NAVY },

  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTxt: { fontSize: 13, color: '#64748B', fontWeight: '600' },

  visitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  datePillTxt: { fontSize: 11, fontWeight: '800', color: GREEN },
  greenBadge: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  greenBadgeTxt: { fontSize: 10, fontWeight: '800', color: '#166534' },
  blueBadge: { backgroundColor: '#E0F2FE', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  blueBadgeTxt: { fontSize: 10, fontWeight: '800', color: '#0369A1' },
  redBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  redBadgeTxt: { fontSize: 10, fontWeight: '800', color: '#B91C1C' },

  visitBody: { gap: 8 },
  docTitle: { fontSize: 16, fontWeight: '800', color: NAVY },
  visitMetaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
  },
  visitMetaItem: { width: '47%' },
  metaLabel: { fontSize: 9, fontWeight: '800', color: '#64748B', letterSpacing: 0.5 },
  metaValue: { fontSize: 12, fontWeight: '700', color: NAVY, marginTop: 1 },
  specSub: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  hospLine: { fontSize: 12, color: '#475569', fontWeight: '600' },

  noteStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  noteStripTxt: { fontSize: 11, fontWeight: '600', color: '#92400E', flex: 1 },

  visitFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  freeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  freeTagTxt: { fontSize: 11, fontWeight: '800', color: '#166534' },
  paidTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  paidTagTxt: { fontSize: 11, fontWeight: '800', color: '#92400E' },

  msgPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  msgPillTxt: { fontSize: 12, fontWeight: '700', color: GREEN },
  calMiniBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  voiceRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  voiceIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceTitle: { fontSize: 14, fontWeight: '700', color: NAVY },
  voiceSub: { fontSize: 11, color: '#64748B', marginTop: 1 },

  modalBar: {
    backgroundColor: GREEN,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalBarTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  docBubble: {
    alignSelf: 'flex-start',
    maxWidth: '82%',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2ECE9',
  },
  meBubble: { alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: GREEN, padding: 12, borderRadius: 14 },
  docTxt: { fontSize: 14, color: NAVY },
  meTxt: { fontSize: 14, color: '#FFFFFF' },
  chatInputBar: {
    flexDirection: 'row',
    gap: 8,
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    fontSize: 14,
    color: NAVY,
  },
  chatSendBtn: { backgroundColor: GREEN, width: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  bookBody: { padding: 16, gap: 12, paddingBottom: 24 },
  patientStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  patientStripTxt: { fontSize: 12, fontWeight: '700', color: DEEP_GREEN },
  secLabel: { fontSize: 13, fontWeight: '800', color: NAVY, marginTop: 4 },
  clinicCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  clinicCardActive: { borderColor: GREEN, borderWidth: 1.5, backgroundColor: '#F0FDF4' },
  clinicTitle: { fontSize: 14, fontWeight: '800', color: NAVY },
  clinicMeta: { fontSize: 12, color: '#64748B' },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  slotChipActive: { backgroundColor: GREEN, borderColor: GREEN },
  slotTxt: { fontSize: 12, fontWeight: '700', color: NAVY },

  noteInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: NAVY,
  },

  bookFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  footerLabel: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  footerPrice: { fontSize: 18, fontWeight: '900', color: GREEN },
  confirmBtn: {
    backgroundColor: GREEN,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
  },
  confirmBtnTxt: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
});
