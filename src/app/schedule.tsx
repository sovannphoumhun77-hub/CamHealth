import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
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

const GREEN = '#057A55';
const DARK_TEAL = '#134E4A';
const NAVY = '#0F2744';

type Tab = 'Upcoming' | 'Missed' | 'Past';
type Person = 'Myself' | 'Mother (75)' | 'Child (7)';

type Appt = {
  id: string;
  day: string;
  month: string;
  year: string;
  weekday: string;
  time: string;
  status: 'Confirmed' | 'Updated by Doctor' | 'Completed' | 'Missed';
  visitType: string;
  doctor: string;
  dept: string;
  hospital: string;
  room: string;
  nssfFree: boolean;
  feeLabel: string;
  note?: string;
  person: Person;
};

const PERSON_META: Record<Person, { fullName: string; healthId: string; coverage: string }> = {
  Myself: {
    fullName: 'Hun Sokha',
    healthId: 'KHM-2026-0841',
    coverage: 'NSSF Member • Free Consultation',
  },
  'Mother (75)': {
    fullName: 'Sokha Mom (75)',
    healthId: 'KHM-1951-0219',
    coverage: 'NSSF & Senior 65+ • Free Consultation',
  },
  'Child (7)': {
    fullName: 'Hun Dara (7)',
    healthId: 'KHM-2019-5503',
    coverage: 'Dependant NSSF • Free Consultation',
  },
};

const HOSPITAL_OPTIONS = [
  { name: 'Calmette Hospital', nssfFree: true, fee: '0 KHR (FREE)', regularFee: '40,000 KHR', doctor: 'Dr. Chan Dara', dept: 'Cardiology', room: 'Building B, Clinic 2A, Room 204' },
  { name: 'Khmer-Soviet Hospital', nssfFree: true, fee: '0 KHR (FREE)', regularFee: '35,000 KHR', doctor: 'Dr. Mey Pisey', dept: 'General Care', room: 'Building A, Room 108' },
  { name: 'National Pediatric', nssfFree: true, fee: '0 KHR (FREE)', regularFee: '30,000 KHR', doctor: 'Dr. Sokunthea', dept: 'Pediatrics', room: 'Outpatient Wing, Room 3' },
  { name: 'Sunrise Japan Hospital', nssfFree: false, fee: '60,000 KHR', regularFee: '60,000 KHR', doctor: 'Dr. Kenji Sato', dept: 'Internal Medicine', room: 'Level 3, Suite 302' },
];

const DATE_SLOTS = [
  { day: '15', month: 'DEC', year: '2026', weekday: 'Tue' },
  { day: '16', month: 'DEC', year: '2026', weekday: 'Wed' },
  { day: '18', month: 'DEC', year: '2026', weekday: 'Fri' },
];

const TIME_SLOTS = ['08:30 AM', '10:00 AM', '02:00 PM'];

const INITIAL_APPTS: Appt[] = [
  {
    id: '1',
    day: '10',
    month: 'DEC',
    year: '2026',
    weekday: 'Thu',
    time: '09:00 AM',
    status: 'Confirmed',
    visitType: 'Doctor Consultation',
    doctor: 'Dr. Chan Dara',
    dept: 'Cardiology',
    hospital: 'Calmette Hospital',
    room: 'Building B, Clinic 2A, Room 204',
    nssfFree: true,
    feeLabel: 'NSSF Free (0 KHR)',
    person: 'Myself',
  },
  {
    id: '2',
    day: '12',
    month: 'DEC',
    year: '2026',
    weekday: 'Sat',
    time: '08:30 AM',
    status: 'Confirmed',
    visitType: 'Doctor Consultation',
    doctor: 'Dr. Chan Dara',
    dept: 'Chronic Care',
    hospital: 'Calmette Hospital',
    room: 'Ground Floor, Room 102',
    nssfFree: true,
    feeLabel: 'NSSF Free (0 KHR)',
    person: 'Mother (75)',
  },
  {
    id: '3',
    day: '14',
    month: 'DEC',
    year: '2026',
    weekday: 'Mon',
    time: '10:30 AM',
    status: 'Updated by Doctor',
    visitType: 'X-Ray & Review',
    doctor: 'Dr. Mey Pisey',
    dept: 'General Care',
    hospital: 'Khmer-Soviet Hospital',
    room: 'Building A, Room 108',
    nssfFree: true,
    feeLabel: 'NSSF Free (0 KHR)',
    note: 'Moved from 12 Dec by doctor. Bring NSSF card.',
    person: 'Mother (75)',
  },
  {
    id: '4',
    day: '18',
    month: 'DEC',
    year: '2026',
    weekday: 'Fri',
    time: '09:30 AM',
    status: 'Confirmed',
    visitType: 'Child Vaccination',
    doctor: 'Dr. Sokunthea',
    dept: 'Pediatrics',
    hospital: 'National Pediatric',
    room: 'Vaccine Room 3',
    nssfFree: true,
    feeLabel: 'NSSF Free (0 KHR)',
    person: 'Child (7)',
  },
  {
    id: '5',
    day: '10',
    month: 'NOV',
    year: '2026',
    weekday: 'Tue',
    time: '08:30 AM',
    status: 'Completed',
    visitType: 'Outpatient Visit',
    doctor: 'Dr. Chan Dara',
    dept: 'Cardiology',
    hospital: 'Calmette Hospital',
    room: 'Building B, Room 204',
    nssfFree: true,
    feeLabel: 'Paid 0 KHR (NSSF)',
    person: 'Myself',
  },
  {
    id: '6',
    day: '02',
    month: 'OCT',
    year: '2026',
    weekday: 'Fri',
    time: '02:00 PM',
    status: 'Missed',
    visitType: 'General Check-up',
    doctor: 'Dr. Mey Pisey',
    dept: 'General Care',
    hospital: 'Khmer-Soviet Hospital',
    room: 'Building A, Room 108',
    nssfFree: true,
    feeLabel: 'NSSF Free (0 KHR)',
    person: 'Myself',
  },
];

export default function ScheduleScreen() {
  const insets = useSafeAreaInsets();
  const [appts, setAppts] = useState<Appt[]>(INITIAL_APPTS);
  const [person, setPerson] = useState<Person>('Myself');
  const [showSwitchMenu, setShowSwitchMenu] = useState(false);
  const [tab, setTab] = useState<Tab>('Upcoming');
  const [voiceReminder, setVoiceReminder] = useState(true);
  const [preRegistered, setPreRegistered] = useState(false);

  const [chatDoctor, setChatDoctor] = useState<string | null>(null);
  const [msgInput, setMsgInput] = useState('');
  const [messages, setMessages] = useState<{ from: 'doc' | 'me'; text: string }[]>([]);

  const [bookModal, setBookModal] = useState(false);
  const [selectedHospIdx, setSelectedHospIdx] = useState(0);
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const [selectedTimeIdx, setSelectedTimeIdx] = useState(0);
  const [bookNote, setBookNote] = useState('');

  const activeMeta = PERSON_META[person];
  const chosenHosp = HOSPITAL_OPTIONS[selectedHospIdx];
  const chosenDate = DATE_SLOTS[selectedDateIdx];
  const chosenTime = TIME_SLOTS[selectedTimeIdx];

  const filtered = appts.filter((a) => {
    if (a.person !== person) return false;
    if (tab === 'Upcoming') return a.status === 'Confirmed' || a.status === 'Updated by Doctor';
    if (tab === 'Past') return a.status === 'Completed';
    return a.status === 'Missed';
  });

  const sendMessage = () => {
    const t = msgInput.trim();
    if (!t) return;
    setMessages((prev) => [
      ...prev,
      { from: 'me', text: t },
      { from: 'doc', text: 'Received. Our clinic desk will review and update your schedule if needed.' },
    ]);
    setMsgInput('');
  };

  const handleConfirmBooking = () => {
    const newAppt: Appt = {
      id: String(Date.now()),
      day: chosenDate.day,
      month: chosenDate.month,
      year: chosenDate.year,
      weekday: chosenDate.weekday,
      time: chosenTime,
      status: 'Confirmed',
      visitType: 'Doctor Consultation',
      doctor: chosenHosp.doctor,
      dept: chosenHosp.dept,
      hospital: chosenHosp.name,
      room: chosenHosp.room,
      nssfFree: chosenHosp.nssfFree,
      feeLabel: chosenHosp.nssfFree ? 'NSSF Free (0 KHR)' : chosenHosp.fee,
      note: bookNote.trim() || undefined,
      person,
    };
    setAppts((prev) => [newAppt, ...prev]);
    setTab('Upcoming');
    setBookModal(false);
    setBookNote('');
    Alert.alert(
      'Appointment Booked',
      `${chosenHosp.name} (${chosenHosp.doctor})\n${chosenDate.weekday}, ${chosenDate.day} ${chosenDate.month} at ${chosenTime}\nFee: ${chosenHosp.fee}`
    );
  };

  const handleCancelAppt = (id: string, hospital: string) => {
    setAppts((prev) => prev.filter((a) => a.id !== id));
    Alert.alert('Appointment Cancelled', `Your visit at ${hospital} has been cancelled.`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* HealthHub-style Clean Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Appointments</Text>
        <View style={styles.nssfHeaderBadge}>
          <Ionicons name="shield-checkmark" size={13} color="#D1FAE5" />
          <Text style={styles.nssfHeaderTxt}>NSSF Active</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* HealthHub-style Patient Switcher Bar */}
        <View style={styles.switcherCard}>
          <TouchableOpacity
            style={styles.switcherRow}
            activeOpacity={0.75}
            onPress={() => setShowSwitchMenu((v) => !v)}>
            <View style={styles.personAvatar}>
              <Ionicons name="person-outline" size={18} color={GREEN} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.switcherName}>{activeMeta.fullName}</Text>
              <Text style={styles.switcherId}>
                {activeMeta.healthId} • {activeMeta.coverage}
              </Text>
            </View>
            <View style={styles.switchBtn}>
              <Text style={styles.switchTxt}>Switch</Text>
              <Ionicons
                name={showSwitchMenu ? 'chevron-up' : 'chevron-down'}
                size={15}
                color={NAVY}
              />
            </View>
          </TouchableOpacity>

          {showSwitchMenu ? (
            <View style={styles.switchDropdown}>
              {(['Myself', 'Mother (75)', 'Child (7)'] as Person[]).map((p) => {
                const active = p === person;
                return (
                  <TouchableOpacity
                    key={p}
                    style={[styles.switchOption, active && styles.switchOptionActive]}
                    onPress={() => {
                      setPerson(p);
                      setShowSwitchMenu(false);
                    }}>
                    <Text style={[styles.switchOptionTxt, active && { color: GREEN }]}>
                      {PERSON_META[p].fullName} ({p})
                    </Text>
                    {active ? <Ionicons name="checkmark" size={16} color={GREEN} /> : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : null}

          {/* Big HealthHub-style "+ Make new appointment" CTA */}
          <TouchableOpacity
            style={styles.makeApptBtn}
            activeOpacity={0.85}
            onPress={() => setBookModal(true)}>
            <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
            <Text style={styles.makeApptTxt}>Make new appointment</Text>
          </TouchableOpacity>
        </View>

        {/* HealthHub-style Underline Tabs */}
        <View style={styles.tabRow}>
          {(['Upcoming', 'Missed', 'Past'] as Tab[]).map((t) => {
            const active = tab === t;
            return (
              <TouchableOpacity
                key={t}
                onPress={() => setTab(t)}
                style={[styles.tabBtn, active && styles.tabBtnActive]}>
                <Text style={[styles.tabTxt, active && styles.tabTxtActive]}>{t}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Live Queue Banner (shown on Upcoming) */}
        {tab === 'Upcoming' ? (
          <View style={styles.queueCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowGap}>
                <Ionicons name="pulse-outline" size={16} color={GREEN} />
                <Text style={styles.queueLabel}>Live Queue • Calmette</Text>
              </View>
              {person === 'Mother (75)' ? (
                <View style={styles.priorityPill}>
                  <Text style={styles.priorityTxt}>Senior 65+ Priority</Text>
                </View>
              ) : (
                <Text style={styles.servingTxt}>Now Serving: #39</Text>
              )}
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.queueNum}>
                {person === 'Mother (75)' ? '#08 • Priority' : '#42 • Est. 2:15 PM'}
              </Text>
              <TouchableOpacity
                style={[styles.checkInBtn, preRegistered && styles.checkInDone]}
                onPress={() => setPreRegistered(true)}>
                <Text style={[styles.checkInTxt, preRegistered && { color: GREEN }]}>
                  {preRegistered ? 'Checked In ✓' : 'Pre-Register'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: person === 'Mother (75)' ? '88%' : '76%' }]}
              />
            </View>
          </View>
        ) : null}

        {/* Appointment Cards */}
        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="calendar-clear-outline" size={32} color="#94A3B8" />
            <Text style={styles.emptyTxt}>No {tab.toLowerCase()} appointments for {person}</Text>
          </View>
        ) : (
          filtered.map((a) => {
            const isUpdated = a.status === 'Updated by Doctor';
            const isMissed = a.status === 'Missed';
            return (
              <View key={a.id} style={styles.card}>
                {/* Top Date + Clinic Info Row (HealthHub style) */}
                <View style={styles.cardMainRow}>
                  <View style={[styles.dateBox, isMissed && { backgroundColor: '#FEF2F2' }]}>
                    <Text style={[styles.dateDay, isMissed && { color: '#B91C1C' }]}>{a.day}</Text>
                    <Text style={[styles.dateMonth, isMissed && { color: '#B91C1C' }]}>{a.month}</Text>
                    <Text style={styles.dateYear}>{a.year}</Text>
                  </View>

                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.hospitalName}>{a.hospital}</Text>
                      <TouchableOpacity
                        style={styles.calIconBtn}
                        onPress={() =>
                          Alert.alert('Saved to Calendar', `${a.hospital} on ${a.day} ${a.month} at ${a.time}`)
                        }>
                        <Ionicons name="calendar-outline" size={16} color={GREEN} />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.timeBlue}>
                      {a.weekday}, {a.time}
                    </Text>
                    <Text style={styles.docLine}>
                      {a.visitType} • {a.doctor}
                    </Text>
                    <Text style={styles.roomTxt}>{a.room}</Text>
                  </View>
                </View>

                {/* NSSF Free Coverage Badge Row */}
                <View style={styles.feeRow}>
                  <View style={a.nssfFree ? styles.nssfFreePill : styles.privateFeePill}>
                    <Ionicons
                      name={a.nssfFree ? 'checkmark-circle' : 'card-outline'}
                      size={14}
                      color={a.nssfFree ? '#166534' : '#92400E'}
                    />
                    <Text style={a.nssfFree ? styles.nssfFreeTxt : styles.privateFeeTxt}>
                      {a.feeLabel}
                    </Text>
                  </View>
                  <View style={isUpdated ? styles.bluePill : isMissed ? styles.redPill : styles.greenPill}>
                    <Text style={isUpdated ? styles.blueTxt : isMissed ? styles.redTxt : styles.greenTxt}>
                      {a.status}
                    </Text>
                  </View>
                </View>

                {/* HealthHub-style Mint Notice Box */}
                <View style={styles.noticeBox}>
                  <Text style={styles.noticeTxt}>
                    {a.note
                      ? a.note
                      : a.nssfFree
                        ? 'Your NSSF card covers this consultation (0 KHR). If you are late, consultation is subject to doctor availability.'
                        : 'Private clinic rate applies. Please arrive 15 minutes early for registration.'}
                  </Text>
                </View>

                {/* Action Row: Message Doctor + Cancel / Book Again */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.msgBtn}
                    onPress={() => {
                      setChatDoctor(a.doctor);
                      setMessages([
                        { from: 'doc', text: `Hello, this is ${a.doctor}'s clinic desk at ${a.hospital}. How can we help?` },
                      ]);
                    }}>
                    <Ionicons name="chatbubble-ellipses-outline" size={16} color={GREEN} />
                    <Text style={styles.msgBtnTxt}>Message Doctor</Text>
                  </TouchableOpacity>

                  {tab === 'Upcoming' ? (
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => handleCancelAppt(a.id, a.hospital)}>
                      <Text style={styles.cancelBtnTxt}>Cancel</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.rebookBtn}
                      onPress={() => setBookModal(true)}>
                      <Text style={styles.rebookBtnTxt}>Book Again</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}

        {/* Khmer Voice Reminder Toggle */}
        <View style={styles.voiceCard}>
          <Ionicons name="volume-high-outline" size={20} color={GREEN} />
          <View style={{ flex: 1 }}>
            <Text style={styles.voiceTitle}>Khmer Voice Reminders</Text>
            <Text style={styles.voiceSub}>Alerts 1 day before & 3 patients before your turn</Text>
          </View>
          <Switch value={voiceReminder} onValueChange={setVoiceReminder} trackColor={{ true: GREEN }} />
        </View>
      </ScrollView>

      {/* Message Doctor Modal */}
      <Modal visible={chatDoctor !== null} animationType="slide" onRequestClose={() => setChatDoctor(null)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F3F7F5' }} edges={['top']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{chatDoctor}</Text>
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
          <View style={[styles.inputRow, { paddingBottom: Math.max(insets.bottom, 14) }]}>
            <TextInput
              value={msgInput}
              onChangeText={setMsgInput}
              placeholder="Write a message to your doctor..."
              placeholderTextColor="#64748B"
              style={styles.input}
            />
            <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
              <Ionicons name="send" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Make New Appointment Booking Modal (with NSSF = Free) */}
      <Modal visible={bookModal} animationType="slide" onRequestClose={() => setBookModal(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: GREEN }} edges={['top']}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setBookModal(false)} hitSlop={10}>
              <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Book Appointment</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView
            style={{ flex: 1, backgroundColor: '#F4F7F6' }}
            contentContainerStyle={styles.bookScroll}>
            {/* Patient Banner */}
            <View style={styles.bookPatientBanner}>
              <Ionicons name="person-circle-outline" size={22} color={GREEN} />
              <View style={{ flex: 1 }}>
                <Text style={styles.bookBannerTitle}>Booking for: {activeMeta.fullName}</Text>
                <Text style={styles.bookBannerSub}>{activeMeta.coverage}</Text>
              </View>
              <View style={styles.nssfVerifyTag}>
                <Text style={styles.nssfVerifyTxt}>NSSF ✓</Text>
              </View>
            </View>

            {/* 1. Select Hospital */}
            <Text style={styles.bookSecTitle}>1. Select Hospital / Clinic</Text>
            <View style={styles.hospGrid}>
              {HOSPITAL_OPTIONS.map((h, idx) => {
                const active = idx === selectedHospIdx;
                return (
                  <TouchableOpacity
                    key={h.name}
                    style={[styles.hospOption, active && styles.hospOptionActive]}
                    onPress={() => setSelectedHospIdx(idx)}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.hospOptTitle, active && { color: GREEN }]}>{h.name}</Text>
                      <View style={h.nssfFree ? styles.nssfFreePill : styles.privateFeePill}>
                        <Text style={h.nssfFree ? styles.nssfFreeTxt : styles.privateFeeTxt}>
                          {h.nssfFree ? 'NSSF FREE' : h.fee}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.hospOptSub}>
                      {h.doctor} • {h.dept}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 2. Select Date */}
            <Text style={styles.bookSecTitle}>2. Choose Date</Text>
            <View style={styles.slotRow}>
              {DATE_SLOTS.map((d, idx) => {
                const active = idx === selectedDateIdx;
                return (
                  <TouchableOpacity
                    key={d.day}
                    style={[styles.slotChip, active && styles.slotChipActive]}
                    onPress={() => setSelectedDateIdx(idx)}>
                    <Text style={[styles.slotChipTxt, active && { color: '#FFFFFF' }]}>
                      {d.weekday}, {d.day} {d.month}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 3. Select Time */}
            <Text style={styles.bookSecTitle}>3. Choose Time</Text>
            <View style={styles.slotRow}>
              {TIME_SLOTS.map((t, idx) => {
                const active = idx === selectedTimeIdx;
                return (
                  <TouchableOpacity
                    key={t}
                    style={[styles.slotChip, active && styles.slotChipActive]}
                    onPress={() => setSelectedTimeIdx(idx)}>
                    <Text style={[styles.slotChipTxt, active && { color: '#FFFFFF' }]}>{t}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 4. Optional Note */}
            <Text style={styles.bookSecTitle}>4. Symptoms / Note (Optional)</Text>
            <TextInput
              value={bookNote}
              onChangeText={setBookNote}
              style={styles.bookInput}
              placeholder="e.g., Follow-up blood pressure check"
              placeholderTextColor="#94A3B8"
            />

            {/* Consultation Fee Summary (HealthHub Total Amount style) */}
            <View style={styles.feeSummaryCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.feeSummaryLabel}>Standard Consultation</Text>
                <Text
                  style={[
                    styles.feeSummaryVal,
                    chosenHosp.nssfFree && { textDecorationLine: 'line-through', color: '#94A3B8' },
                  ]}>
                  {chosenHosp.regularFee}
                </Text>
              </View>
              {chosenHosp.nssfFree ? (
                <View style={styles.rowBetween}>
                  <Text style={[styles.feeSummaryLabel, { color: GREEN }]}>
                    NSSF Card Benefit (CamDX)
                  </Text>
                  <Text style={[styles.feeSummaryVal, { color: GREEN }]}>
                    -{chosenHosp.regularFee}
                  </Text>
                </View>
              ) : null}
              <View style={styles.divider} />
              <View style={styles.rowBetween}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={[styles.totalValue, chosenHosp.nssfFree && { color: GREEN }]}>
                  {chosenHosp.fee}
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Bottom Confirm Bar */}
          <View
            style={[
              styles.bookBottomBar,
              { paddingBottom: Math.max(insets.bottom, 14) },
            ]}>
            <View>
              <Text style={styles.bottomTotalLabel}>Total Amount</Text>
              <Text style={styles.bottomTotalVal}>{chosenHosp.fee}</Text>
            </View>
            <TouchableOpacity style={styles.confirmBookBtn} onPress={handleConfirmBooking}>
              <Text style={styles.confirmBookTxt}>Confirm Booking</Text>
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
  nssfHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#065F46',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  nssfHeaderTxt: { fontSize: 11, fontWeight: '700', color: '#D1FAE5' },

  container: { flexGrow: 1, backgroundColor: '#F3F7F5', paddingBottom: 28 },

  switcherCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 12,
  },
  switcherRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  personAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  switcherName: { fontSize: 14, fontWeight: '800', color: NAVY },
  switcherId: { fontSize: 11, color: '#64748B', marginTop: 1 },
  switchBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 8 },
  switchTxt: { fontSize: 13, fontWeight: '700', color: NAVY },
  switchDropdown: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  switchOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  switchOptionActive: { backgroundColor: '#ECFDF5' },
  switchOptionTxt: { fontSize: 13, fontWeight: '600', color: NAVY },

  makeApptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: DARK_TEAL,
    borderRadius: 10,
    paddingVertical: 12,
  },
  makeApptTxt: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },

  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: GREEN },
  tabTxt: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  tabTxtActive: { color: NAVY },

  queueCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 8,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  queueLabel: { fontSize: 12, fontWeight: '700', color: GREEN },
  servingTxt: { fontSize: 11, fontWeight: '700', color: '#64748B' },
  priorityPill: { backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  priorityTxt: { fontSize: 11, fontWeight: '700', color: GREEN },
  queueNum: { fontSize: 19, fontWeight: '800', color: NAVY },
  checkInBtn: { backgroundColor: GREEN, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  checkInDone: { backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: GREEN },
  checkInTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  progressTrack: { height: 6, backgroundColor: '#E2E8F0', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: GREEN, borderRadius: 4 },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTxt: { fontSize: 13, color: '#64748B', fontWeight: '600' },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  cardMainRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  dateBox: {
    width: 52,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDay: { fontSize: 18, fontWeight: '800', color: NAVY },
  dateMonth: { fontSize: 10, fontWeight: '800', color: GREEN },
  dateYear: { fontSize: 9, fontWeight: '600', color: '#64748B' },
  hospitalName: { fontSize: 15, fontWeight: '800', color: NAVY, flex: 1 },
  calIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeBlue: { fontSize: 13, fontWeight: '700', color: '#0284C7' },
  docLine: { fontSize: 13, fontWeight: '600', color: '#334155', marginTop: 2 },
  roomTxt: { fontSize: 11, color: '#64748B' },

  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nssfFreePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  nssfFreeTxt: { fontSize: 11, fontWeight: '800', color: '#166534' },
  privateFeePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  privateFeeTxt: { fontSize: 11, fontWeight: '800', color: '#92400E' },

  greenPill: { backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  greenTxt: { color: GREEN, fontSize: 10, fontWeight: '700' },
  bluePill: { backgroundColor: '#E0F2FE', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  blueTxt: { color: '#0369A1', fontSize: 10, fontWeight: '700' },
  redPill: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  redTxt: { color: '#B91C1C', fontSize: 10, fontWeight: '700' },

  noticeBox: {
    backgroundColor: '#EFFAF5',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  noticeTxt: { fontSize: 11, color: '#334155', lineHeight: 16 },

  actionRow: { flexDirection: 'row', gap: 10 },
  msgBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingVertical: 10,
    borderRadius: 10,
  },
  msgBtnTxt: { color: GREEN, fontWeight: '700', fontSize: 13 },
  cancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingVertical: 10,
    borderRadius: 10,
  },
  cancelBtnTxt: { color: NAVY, fontWeight: '700', fontSize: 13 },
  rebookBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: DARK_TEAL,
    paddingVertical: 10,
    borderRadius: 10,
  },
  rebookBtnTxt: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },

  voiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  voiceTitle: { fontSize: 14, fontWeight: '700', color: NAVY },
  voiceSub: { fontSize: 11, color: '#64748B', marginTop: 1 },

  modalHeader: {
    backgroundColor: GREEN,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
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
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
  },
  input: {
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
  sendBtn: { backgroundColor: GREEN, width: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  bookScroll: { padding: 16, gap: 12, paddingBottom: 24 },
  bookPatientBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  bookBannerTitle: { fontSize: 14, fontWeight: '800', color: NAVY },
  bookBannerSub: { fontSize: 11, color: GREEN, fontWeight: '600', marginTop: 2 },
  nssfVerifyTag: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  nssfVerifyTxt: { fontSize: 11, fontWeight: '800', color: '#166534' },

  bookSecTitle: { fontSize: 13, fontWeight: '800', color: NAVY, marginTop: 4 },
  hospGrid: { gap: 8 },
  hospOption: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  hospOptionActive: { borderColor: GREEN, borderWidth: 1.5, backgroundColor: '#F0FDF4' },
  hospOptTitle: { fontSize: 14, fontWeight: '800', color: NAVY },
  hospOptSub: { fontSize: 12, color: '#64748B' },

  slotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  slotChipActive: { backgroundColor: GREEN, borderColor: GREEN },
  slotChipTxt: { fontSize: 12, fontWeight: '700', color: NAVY },

  bookInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: NAVY,
  },

  feeSummaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
    marginTop: 4,
  },
  feeSummaryLabel: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  feeSummaryVal: { fontSize: 13, color: NAVY, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#E2E8F0' },
  totalLabel: { fontSize: 15, fontWeight: '800', color: NAVY },
  totalValue: { fontSize: 17, fontWeight: '800', color: NAVY },

  bookBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  bottomTotalLabel: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  bottomTotalVal: { fontSize: 18, fontWeight: '800', color: GREEN },
  confirmBookBtn: {
    backgroundColor: DARK_TEAL,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
  },
  confirmBookTxt: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
});
