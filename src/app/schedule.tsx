import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GREEN = '#057A55';
const NAVY = '#0F2744';

type Tab = 'Upcoming' | 'Past' | 'Missed';
type Person = 'Myself' | 'Mother (75)' | 'Child (7)';

type Appt = {
  id: string;
  day: string;
  month: string;
  time: string;
  status: 'Confirmed' | 'Updated by Doctor' | 'Completed' | 'Missed';
  visitType: string;
  doctor: string;
  dept: string;
  hospital: string;
  room: string;
  prep?: string;
  note?: string;
  person: Person;
};

const INITIAL_APPTS: Appt[] = [
  {
    id: '1',
    day: '10',
    month: 'DEC',
    time: '09:00 AM',
    status: 'Confirmed',
    visitType: 'Specialist',
    doctor: 'Dr. Chan Dara',
    dept: 'Cardiology',
    hospital: 'Calmette Hospital (NSSF)',
    room: 'Room 204, Building B',
    prep: 'Bring National ID • No fasting needed',
    person: 'Myself',
  },
  {
    id: '2',
    day: '12',
    month: 'DEC',
    time: '08:30 AM',
    status: 'Confirmed',
    visitType: 'Outpatient',
    doctor: 'Dr. Chan Dara',
    dept: 'Chronic Care',
    hospital: 'Calmette Hospital (NSSF)',
    room: 'Room 102, Ground Floor',
    prep: 'Fast 8 hours before blood sugar test',
    person: 'Mother (75)',
  },
  {
    id: '3',
    day: '14',
    month: 'DEC',
    time: '10:30 AM',
    status: 'Updated by Doctor',
    visitType: 'X-Ray & Review',
    doctor: 'Dr. Mey Pisey',
    dept: 'General Care',
    hospital: 'Khmer-Soviet Hospital (NSSF)',
    room: 'Room 108, Building A',
    note: 'Moved from 12 Dec by doctor',
    person: 'Mother (75)',
  },
  {
    id: '4',
    day: '18',
    month: 'DEC',
    time: '09:30 AM',
    status: 'Confirmed',
    visitType: 'Vaccination',
    doctor: 'Dr. Sokunthea',
    dept: 'Pediatrics',
    hospital: 'National Pediatric Hospital',
    room: 'Vaccine Room 3',
    person: 'Child (7)',
  },
  {
    id: '5',
    day: '10',
    month: 'NOV',
    time: '08:30 AM',
    status: 'Completed',
    visitType: 'Outpatient',
    doctor: 'Dr. Chan Dara',
    dept: 'Cardiology',
    hospital: 'Calmette Hospital (NSSF)',
    room: 'Room 204 • Visit #6',
    person: 'Myself',
  },
  {
    id: '6',
    day: '02',
    month: 'OCT',
    time: '02:00 PM',
    status: 'Missed',
    visitType: 'Check-up',
    doctor: 'Dr. Mey Pisey',
    dept: 'General Care',
    hospital: 'Khmer-Soviet Hospital (NSSF)',
    room: 'Room 108',
    person: 'Myself',
  },
];

export default function ScheduleScreen() {
  const [person, setPerson] = useState<Person>('Myself');
  const [tab, setTab] = useState<Tab>('Upcoming');
  const [voiceReminder, setVoiceReminder] = useState(true);
  const [preRegistered, setPreRegistered] = useState(false);

  const [chatDoctor, setChatDoctor] = useState<string | null>(null);
  const [msgInput, setMsgInput] = useState('');
  const [messages, setMessages] = useState<{ from: 'doc' | 'me'; text: string }[]>([]);

  const [reqModal, setReqModal] = useState(false);
  const [reqHospital, setReqHospital] = useState('Calmette Hospital (NSSF)');
  const [reqDept, setReqDept] = useState('General Care');
  const [reqNote, setReqNote] = useState('');

  const filtered = INITIAL_APPTS.filter((a) => {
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

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Clean Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Appointments & Queue</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setReqModal(true)}>
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Person Filter */}
        <View style={styles.personRow}>
          {(['Myself', 'Mother (75)', 'Child (7)'] as Person[]).map((p) => {
            const active = person === p;
            return (
              <TouchableOpacity
                key={p}
                onPress={() => setPerson(p)}
                style={[styles.personChip, active && styles.personChipActive]}>
                <Text style={[styles.personTxt, active && { color: '#FFFFFF' }]}>{p}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Live Queue Progress Card */}
        <View style={styles.queueCard}>
          <View style={styles.rowBetween}>
            <View style={styles.rowGap}>
              <Ionicons name="pulse-outline" size={16} color={GREEN} />
              <Text style={styles.queueLabel}>Live Queue • Calmette</Text>
            </View>
            {person === 'Mother (75)' ? (
              <View style={styles.priorityPill}>
                <Text style={styles.priorityTxt}>Senior 65+ ✓</Text>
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
            <View style={[styles.progressFill, { width: person === 'Mother (75)' ? '88%' : '76%' }]} />
          </View>
          <Text style={styles.queueSub}>
            {person === 'Mother (75)'
              ? '1 patient ahead • Fast-track senior counter'
              : '3 patients ahead of you • Wait comfortably at home'}
          </Text>
        </View>

        {/* Upcoming / Past / Missed Tabs */}
        <View style={styles.tabRow}>
          {(['Upcoming', 'Past', 'Missed'] as Tab[]).map((t) => {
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
                <View style={styles.cardMainRow}>
                  {/* Date Block */}
                  <View style={[styles.dateBox, isMissed && { backgroundColor: '#FEF2F2' }]}>
                    <Text style={[styles.dateMonth, isMissed && { color: '#B91C1C' }]}>{a.month}</Text>
                    <Text style={[styles.dateDay, isMissed && { color: '#B91C1C' }]}>{a.day}</Text>
                  </View>

                  {/* Details */}
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.timeTxt}>{a.time} • {a.visitType}</Text>
                      <View style={isUpdated ? styles.bluePill : isMissed ? styles.redPill : styles.greenPill}>
                        <Text style={isUpdated ? styles.blueTxt : isMissed ? styles.redTxt : styles.greenTxt}>
                          {a.status}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.docName}>{a.doctor}</Text>
                    <Text style={styles.meta}>{a.dept} • {a.hospital}</Text>
                    <Text style={styles.room}>{a.room}</Text>
                  </View>
                </View>

                {a.prep ? (
                  <View style={styles.prepBox}>
                    <Ionicons name="checkmark-circle-outline" size={14} color={GREEN} />
                    <Text style={styles.prepTxt}>{a.prep}</Text>
                  </View>
                ) : null}

                {a.note ? (
                  <View style={styles.noteBox}>
                    <Ionicons name="information-circle-outline" size={14} color="#B45309" />
                    <Text style={styles.noteTxt}>{a.note}</Text>
                  </View>
                ) : null}

                {/* Clean Actions: Message Doctor + Add to Calendar */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.msgBtn}
                    onPress={() => {
                      setChatDoctor(a.doctor);
                      setMessages([
                        { from: 'doc', text: `Hello, this is ${a.doctor}'s clinic desk. How can we help?` },
                      ]);
                    }}>
                    <Ionicons name="chatbubble-ellipses-outline" size={16} color={GREEN} />
                    <Text style={styles.msgBtnTxt}>Message Doctor</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.calBtn}
                    onPress={() => Alert.alert('Saved to Calendar', `${a.doctor} on ${a.day} ${a.month} at ${a.time}`)}>
                    <Ionicons name="calendar-outline" size={16} color={NAVY} />
                  </TouchableOpacity>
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
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F3F7F5' }}>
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
          <View style={styles.inputRow}>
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

      {/* Request New Appointment Modal */}
      <Modal visible={reqModal} transparent animationType="fade" onRequestClose={() => setReqModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.reqCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.docName}>Request Appointment</Text>
              <TouchableOpacity onPress={() => setReqModal(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>
            <Text style={styles.meta}>Select your preferred clinic. The doctor will confirm your exact slot.</Text>
            <TextInput value={reqHospital} onChangeText={setReqHospital} style={styles.modalInput} placeholder="Hospital" />
            <TextInput value={reqDept} onChangeText={setReqDept} style={styles.modalInput} placeholder="Department / Service" />
            <TextInput
              value={reqNote}
              onChangeText={setReqNote}
              style={styles.modalInput}
              placeholder="Symptoms or preferred day (optional)"
              placeholderTextColor="#94A3B8"
            />
            <TouchableOpacity
              style={styles.submitReqBtn}
              onPress={() => {
                setReqModal(false);
                Alert.alert('Request Sent', `Sent to ${reqHospital} (${reqDept}) for ${person}.`);
              }}>
              <Text style={styles.submitReqTxt}>Send Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: GREEN },
  header: {
    backgroundColor: GREEN, paddingHorizontal: 18, paddingVertical: 13,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  addBtn: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: '#065F46',
    alignItems: 'center', justifyContent: 'center',
  },
  container: { flexGrow: 1, backgroundColor: '#F3F7F5', padding: 16, gap: 12, paddingBottom: 28 },

  personRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  personChip: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5E1',
  },
  personChipActive: { backgroundColor: GREEN, borderColor: GREEN },
  personTxt: { fontSize: 12, fontWeight: '700', color: NAVY },

  queueCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#A7F3D0', gap: 8,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  queueLabel: { fontSize: 12, fontWeight: '700', color: GREEN },
  servingTxt: { fontSize: 11, fontWeight: '700', color: '#64748B' },
  priorityPill: { backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  priorityTxt: { fontSize: 11, fontWeight: '700', color: GREEN },
  queueNum: { fontSize: 20, fontWeight: '800', color: NAVY },
  checkInBtn: { backgroundColor: GREEN, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  checkInDone: { backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: GREEN },
  checkInTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  progressTrack: { height: 7, backgroundColor: '#E2E8F0', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: GREEN, borderRadius: 4 },
  queueSub: { fontSize: 11, color: '#64748B' },

  tabRow: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 12, padding: 3 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#FFFFFF' },
  tabTxt: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  tabTxtActive: { color: NAVY },

  emptyCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 28, alignItems: 'center',
    gap: 8, borderWidth: 1, borderColor: '#E2ECE9',
  },
  emptyTxt: { fontSize: 13, color: '#64748B', fontWeight: '600' },

  card: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#E2ECE9', gap: 8,
  },
  cardMainRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  dateBox: {
    width: 50, height: 56, borderRadius: 12, backgroundColor: '#ECFDF5',
    alignItems: 'center', justifyContent: 'center',
  },
  dateMonth: { fontSize: 10, fontWeight: '800', color: GREEN },
  dateDay: { fontSize: 20, fontWeight: '800', color: NAVY },
  timeTxt: { fontSize: 11, fontWeight: '700', color: GREEN, flex: 1 },
  greenPill: { backgroundColor: '#DCFCE7', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  greenTxt: { color: '#166534', fontSize: 10, fontWeight: '700' },
  bluePill: { backgroundColor: '#E0F2FE', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  blueTxt: { color: '#0369A1', fontSize: 10, fontWeight: '700' },
  redPill: { backgroundColor: '#FEE2E2', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  redTxt: { color: '#B91C1C', fontSize: 10, fontWeight: '700' },

  docName: { fontSize: 15, fontWeight: '800', color: NAVY },
  meta: { fontSize: 12, color: '#475569' },
  room: { fontSize: 11, color: '#64748B' },
  prepBox: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F8FAFC', padding: 8, borderRadius: 8 },
  prepTxt: { fontSize: 11, color: '#334155', fontWeight: '600' },
  noteBox: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFBEB', padding: 8, borderRadius: 8 },
  noteTxt: { color: '#92400E', fontSize: 11, fontWeight: '600' },

  actionRow: { flexDirection: 'row', gap: 8 },
  msgBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', paddingVertical: 9, borderRadius: 10,
  },
  msgBtnTxt: { color: GREEN, fontWeight: '700', fontSize: 13 },
  calBtn: {
    width: 42, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#F1F5F9', borderRadius: 10, borderWidth: 1, borderColor: '#CBD5E1',
  },

  voiceCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF',
    borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#E2ECE9',
  },
  voiceTitle: { fontSize: 14, fontWeight: '700', color: NAVY },
  voiceSub: { fontSize: 11, color: '#64748B', marginTop: 1 },

  modalHeader: {
    backgroundColor: GREEN, paddingHorizontal: 18, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  modalTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  docBubble: {
    alignSelf: 'flex-start', maxWidth: '82%', backgroundColor: '#FFFFFF',
    padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#E2ECE9',
  },
  meBubble: { alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: GREEN, padding: 12, borderRadius: 14 },
  docTxt: { fontSize: 14, color: NAVY },
  meTxt: { fontSize: 14, color: '#FFFFFF' },
  inputRow: { flexDirection: 'row', gap: 8, padding: 14, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderColor: '#E2E8F0' },
  input: {
    flex: 1, backgroundColor: '#F8FAFC', borderRadius: 12, paddingHorizontal: 12,
    paddingVertical: 10, borderWidth: 1, borderColor: '#CBD5E1', fontSize: 14, color: NAVY,
  },
  sendBtn: { backgroundColor: GREEN, width: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15, 39, 68, 0.55)', justifyContent: 'center', padding: 20 },
  reqCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, gap: 10 },
  modalInput: {
    backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1',
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: NAVY,
  },
  submitReqBtn: { backgroundColor: GREEN, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 4 },
  submitReqTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
