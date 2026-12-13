import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { ComponentProps, useEffect, useState } from 'react';
import { Alert, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLang } from '@/components/language-context';
import {
  ApiHospital,
  createAppointment,
  fetchAppointments,
  fetchHospitals,
  fetchMembers,
  payMedicalBill,
  requestPrescriptionRefill,
  updateAppointmentStatus,
} from '@/services/camhealthApi';

type IconName = ComponentProps<typeof Ionicons>['name'];
type MemberId = 'sokha' | 'mother' | 'child';
type SectionId =
  | 'personal' | 'records' | 'vaccines' | 'labs' | 'prescriptions' | 'alerts' | 'documents'
  | 'appointments' | 'bills' | 'birth' | 'growth' | 'schoolHealth' | 'schoolDental';

const GREEN = '#057A55';
const NAVY = '#0F2744';

const MEMBERS: Record<MemberId, {
  label: string; name: string; khmer: string; age: string; gender: string; dob: string;
  healthId: string; nationalId: string; phone: string; address: string; blood: string;
  coverage: string; emergency: string; authBadge: string; isChild?: boolean;
  alerts: { title: string; detail: string; level: 'high' | 'medium' }[];
  records: { date: string; title: string; doctor: string; hospital: string; note: string }[];
  vaccines: { name: string; dose: string; date: string; place: string; done: boolean }[];
  labs: { name: string; date: string; result: string; status: 'Normal' | 'High' }[];
  meds: { id?: number; name: string; dose: string; schedule: string; refills: number; active: boolean; refillRequested?: boolean }[];
  docs: { title: string; type: string; date: string }[];
  appointments: { id: string; doctor: string; dept: string; hospital: string; time: string; status: string }[];
  bills: { id: string; desc: string; hospital: string; date: string; amount: string; paid: boolean; khqrRef?: string }[];
  birth?: { weight: string; length: string; hospital: string; delivery: string; apgar: string };
  growth?: { metric: string; value: string; percentile: string; pct: number }[];
  schoolHealth?: { date: string; check: string; result: string }[];
  schoolDental?: { date: string; check: string; result: string }[];
}> = {
  sokha: {
    label: 'Me', name: 'MAO Socheata', khmer: 'ម៉ៅ សុជាតា', age: '46 yrs', gender: 'Female', dob: '01 Jan 1980',
    healthId: 'PERSON-0001', nationalId: 'ASSIGNED-ID-0001', phone: '+855 12 345 678',
    address: 'Tonle Basak, Phnom Penh', blood: 'O+', coverage: 'NSSF Member',
    emergency: 'YIM Dara (Spouse • PERSON-0025)', authBadge: 'Self • Verified Owner',
    alerts: [{ title: 'Penicillin Allergy', detail: 'Severe skin rash & breathing trouble (2023)', level: 'high' }],
    records: [
      { date: '10 Nov 2026', title: 'Monthly Heart Check-up', doctor: 'Dr. Chan Dara', hospital: 'Calmette Hospital', note: 'Heart & blood pressure normal.' },
      { date: '02 Aug 2026', title: 'Dengue Fever (Recovered)', doctor: 'Dr. Mey Pisey', hospital: 'Khmer-Soviet Hospital', note: 'Fully recovered.' },
    ],
    vaccines: [
      { name: 'COVID-19 (Sinovac)', dose: 'Dose 1–3', date: '2021–2022', place: 'MoH Site', done: true },
      { name: 'Hepatitis B', dose: 'Booster', date: '15 Jan 2025', place: 'Calmette Hospital', done: true },
      { name: 'Tetanus (Td)', dose: 'Booster', date: 'Due Jan 2027', place: '—', done: false },
    ],
    labs: [
      { name: 'Complete Blood Count', date: '10 Nov 2026', result: 'Hb 14.2 g/dL', status: 'Normal' },
      { name: 'Cholesterol (LDL)', date: '10 Nov 2026', result: '142 mg/dL', status: 'High' },
    ],
    meds: [{ name: 'Propranolol 10mg', dose: '1 tablet', schedule: 'Morning, after breakfast', refills: 2, active: true }],
    docs: [{ title: 'Medical Certificate (Sick Leave)', type: 'PDF • verify.gov.kh', date: '03 Aug 2026' }],
    appointments: [
      { id: 'a1', doctor: 'Dr. Chan Dara', dept: 'Cardiology', hospital: 'Calmette Hospital (NSSF)', time: 'Tomorrow, 09:00 AM', status: 'Confirmed' },
    ],
    bills: [{ id: 'b1', desc: 'Voluntary NSSF Contribution', hospital: 'NSSF Cambodia', date: '01 Dec 2026', amount: '15,600 KHR', paid: false }],
  },
  mother: {
    label: 'Mother', name: 'PICH Sreyneang', khmer: 'ពេជ្រ ស្រីនាង', age: '78 yrs', gender: 'Female', dob: '05 Feb 1948',
    healthId: 'PERSON-0116', nationalId: 'ASSIGNED-ID-0116', phone: 'Managed by Socheata',
    address: 'Kandal Province', blood: 'A+', coverage: 'NSSF (Free Care)',
    emergency: 'MAO Socheata (Daughter / Caregiver) • +855 12 345 678',
    authBadge: 'Caregiver Access Active ✓',
    alerts: [
      { title: 'Diabetes', detail: 'Take medicine after meals. Eat less sugar & white rice.', level: 'high' },
      { title: 'High Blood Pressure', detail: 'Check blood pressure daily. Avoid salty food.', level: 'medium' },
    ],
    records: [
      { date: '10 Nov 2026', title: 'Diabetes Check-up', doctor: 'Dr. Chan Dara', hospital: 'Calmette Hospital', note: 'Blood sugar stable (126 mg/dL).' },
      { date: '12 Oct 2026', title: 'Diabetes Follow-up', doctor: 'Dr. Mey Pisey', hospital: 'Khmer-Soviet Hospital', note: 'Blood sugar controlled.' },
    ],
    vaccines: [
      { name: 'Flu Shot (Influenza)', dose: 'Yearly', date: '20 Sep 2026', place: 'Kandal Health Center', done: true },
      { name: 'Lung Protection', dose: 'Dose 1', date: 'Due Jan 2027', place: '—', done: false },
    ],
    labs: [
      { name: 'Blood Sugar (Fasting)', date: '10 Nov 2026', result: '126 mg/dL', status: 'Normal' },
      { name: '3-Month Blood Sugar', date: '12 Oct 2026', result: '7.4 %', status: 'High' },
    ],
    meds: [
      { name: 'Amlodipine 5mg', dose: '1 tablet', schedule: 'Morning, after breakfast', refills: 3, active: true },
      { name: 'Metformin 500mg', dose: '1 tablet', schedule: 'Morning & night, after meals', refills: 3, active: true },
    ],
    docs: [
      { title: 'NSSF Chronic Care Card', type: 'PDF • verify.gov.kh', date: '01 Jan 2026' },
      { title: 'Lab Report – HbA1c', type: 'PDF', date: '12 Oct 2026' },
    ],
    appointments: [
      { id: 'm1', doctor: 'Dr. Chan Dara', dept: 'Cardiology', hospital: 'Calmette Hospital (NSSF)', time: '12 Dec, 08:30 AM', status: 'Confirmed' },
      { id: 'm2', doctor: 'Dr. Mey Pisey', dept: 'Diabetes Clinic', hospital: 'Khmer-Soviet (NSSF)', time: '22 Dec, 10:00 AM', status: 'Scheduled' },
    ],
    bills: [
      { id: 'mb1', desc: 'Outpatient Consultation + Labs', hospital: 'Calmette Hospital', date: '10 Nov 2026', amount: '0 KHR (NSSF Covered)', paid: true },
      { id: 'mb2', desc: 'Private Blood Glucose Strips', hospital: 'Calmette Pharmacy', date: '01 Dec 2026', amount: '24,000 KHR', paid: false },
    ],
  },
  child: {
    label: 'Child', name: 'MAO Raksmey', khmer: 'ម៉ៅ រស្មី', age: '7 yrs', gender: 'Male', dob: '08 Oct 2019',
    healthId: 'PERSON-0038', nationalId: 'ASSIGNED-ID-0038', phone: 'Parent: MAO Socheata',
    address: 'Phnom Penh', blood: 'O+', coverage: 'Dependent (NSSF)',
    emergency: 'MAO Socheata (Mother) • +855 12 345 678',
    authBadge: 'Legal Guardian ✓ (Birth Certificate Linked)', isChild: true,
    alerts: [],
    records: [{ date: '15 Sep 2026', title: 'Annual Pediatric Check-up', doctor: 'Dr. Sokunthea', hospital: 'National Pediatric Hospital', note: 'Healthy growth & vision.' }],
    vaccines: [
      { name: 'BCG & Hep B', dose: 'At birth', date: '08 Oct 2019', place: 'National Maternal Hospital', done: true },
      { name: 'DTP-HepB-Hib', dose: 'Dose 1–3', date: '2020', place: 'Calmette Hospital', done: true },
      { name: 'MMR Booster', dose: 'School Age', date: 'Due Jan 2027', place: '—', done: false },
    ],
    labs: [{ name: 'Hemoglobin Check', date: '15 Sep 2026', result: '12.5 g/dL', status: 'Normal' }],
    meds: [{ name: 'Multivitamin Chewable', dose: '1 tablet', schedule: 'Once daily', refills: 2, active: true }],
    docs: [
      { title: 'Official Birth Certificate', type: 'PDF • verify.gov.kh', date: '10 Oct 2019' },
      { title: 'School Health Booklet', type: 'Digital Record', date: '15 Sep 2026' },
    ],
    appointments: [
      { id: 'c1', doctor: 'Dr. Sokunthea', dept: 'Pediatrics', hospital: 'National Pediatric Hospital', time: '18 Dec, 09:30 AM', status: 'Confirmed' },
    ],
    bills: [{ id: 'cb1', desc: 'School Dental Fluoride Sealant', hospital: 'National Pediatric', date: '15 Sep 2026', amount: '18,000 KHR', paid: false }],
    birth: { weight: '3.2 kg', length: '50 cm', hospital: 'National Maternal & Child Hospital', delivery: 'Normal Delivery', apgar: '9 / 10' },
    growth: [
      { metric: 'Height (122 cm)', value: '60th percentile', percentile: 'Normal healthy track', pct: 60 },
      { metric: 'Weight (23.4 kg)', value: '55th percentile', percentile: 'Normal healthy track', pct: 55 },
      { metric: 'BMI (15.7)', value: '52nd percentile', percentile: 'Healthy range', pct: 52 },
    ],
    schoolHealth: [
      { date: 'Sep 2026', check: 'Vision Screening (Primary Grade 2)', result: '20/20 Normal' },
      { date: 'Sep 2026', check: 'Hearing & Spine Check', result: 'Passed' },
    ],
    schoolDental: [
      { date: 'Oct 2026', check: 'School Dental Screening', result: 'No cavities • Fluoride applied' },
      { date: 'Apr 2026', check: 'Routine Cleaning', result: 'Healthy gums' },
    ],
  },
};

const BASE_SECTIONS: { id: SectionId; title: string; titleKm: string; icon: IconName; tint: string; bg: string }[] = [
  { id: 'appointments', title: 'Manage Hospital Appointments', titleKm: 'គ្រប់គ្រងការណាត់ជួបមន្ទីរពេទ្យ', icon: 'calendar-outline', tint: GREEN, bg: '#ECFDF5' },
  { id: 'bills', title: 'Medical Bills & Payments', titleKm: 'វិក្កយបត្រ និងការបង់ប្រាក់', icon: 'card-outline', tint: '#0369A1', bg: '#E0F2FE' },
  { id: 'personal', title: 'Personal Identification Info', titleKm: 'ព័ត៌មានអត្តសញ្ញាណផ្ទាល់ខ្លួន', icon: 'person-outline', tint: '#0F2744', bg: '#F1F5F9' },
  { id: 'records', title: 'Medical Records', titleKm: 'កំណត់ត្រាសុខភាព', icon: 'clipboard-outline', tint: GREEN, bg: '#ECFDF5' },
  { id: 'vaccines', title: 'Vaccination History', titleKm: 'ប្រវត្តិការចាក់វ៉ាក់សាំង', icon: 'shield-checkmark-outline', tint: '#7C3AED', bg: '#F3E8FF' },
  { id: 'labs', title: 'Laboratory Reports', titleKm: 'លទ្ធផលពិនិត្យឈាម និងមន្ទីរពិសោធន៍', icon: 'flask-outline', tint: '#0E7490', bg: '#CFFAFE' },
  { id: 'prescriptions', title: 'Prescriptions & Refills', titleKm: 'វេជ្ជបញ្ជា និងការសុំថ្នាំបន្ត', icon: 'medkit-outline', tint: '#C2410C', bg: '#FFEDD5' },
  { id: 'alerts', title: 'Medical Alerts & Allergies', titleKm: 'ការព្រមានសុខភាព និងប្រតិកម្មថ្នាំ', icon: 'warning-outline', tint: '#B91C1C', bg: '#FEE2E2' },
  { id: 'documents', title: 'Medical Documents', titleKm: 'ឯកសារវេជ្ជសាស្ត្រ', icon: 'folder-open-outline', tint: '#475569', bg: '#F1F5F9' },
];

const CHILD_SECTIONS: { id: SectionId; title: string; titleKm: string; icon: IconName; tint: string; bg: string }[] = [
  { id: 'birth', title: 'Birth Information', titleKm: 'ព័ត៌មានកំណើត', icon: 'happy-outline', tint: '#DB2777', bg: '#FCE7F3' },
  { id: 'growth', title: 'Growth Charts', titleKm: 'តារាងតាមដានការលូតលាស់', icon: 'trending-up-outline', tint: GREEN, bg: '#ECFDF5' },
  { id: 'schoolHealth', title: 'School Health Records', titleKm: 'កំណត់ត្រាសុខភាពសាលារៀន', icon: 'school-outline', tint: '#0369A1', bg: '#E0F2FE' },
  { id: 'schoolDental', title: 'School Dental Records', titleKm: 'កំណត់ត្រាធ្មេញសាលារៀន', icon: 'sparkles-outline', tint: '#7C3AED', bg: '#F3E8FF' },
];

function Row({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, danger && { color: '#B91C1C' }]}>{value}</Text>
    </View>
  );
}

function Badge({ text, color, bg }: { text: string; color: string; bg: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{text}</Text>
    </View>
  );
}

export default function CareCircleScreen() {
  const params = useLocalSearchParams<{ section?: string; member?: string }>();
  const { t } = useLang();
  const [membersMap, setMembersMap] = useState(MEMBERS);
  const [memberId, setMemberId] = useState<MemberId>('mother');
  const [section, setSection] = useState<SectionId | null>(null);
  const [authModal, setAuthModal] = useState(false);
  const [reqId, setReqId] = useState('');
  const [authError, setAuthError] = useState('');
  const [hospitals, setHospitals] = useState<ApiHospital[]>([
    { id: 'FACILITY-0001', code: 'FAC-0001', name: 'Tonle Basak community clinic', badge: 'NSSF', category: 'Clinics', hasEr: false, nssfFree: true, distance: '0.9 km', waitTime: '~10 min', doctor: 'Dr. KEO Sophea', specialty: 'General practice', room: 'Room 101', finalFee: '0 KHR (Free)', availableBeds: 6, referralStatus: 'OPEN' },
    { id: 'FACILITY-0004', code: 'FAC-0004', name: 'Daun Penh health center', badge: 'NSSF', category: 'Health Center', hasEr: false, nssfFree: true, distance: '1.8 km', waitTime: '~12 min', doctor: 'Dr. TEP Piseth', specialty: 'Family medicine', room: 'Room 102', finalFee: '0 KHR (Free)', availableBeds: 8, referralStatus: 'OPEN' },
    { id: 'FACILITY-0008', code: 'FAC-0008', name: '7 Makara referral hospital', badge: 'NSSF', category: 'Referral', hasEr: true, nssfFree: true, distance: '2.4 km', waitTime: '~15 min', doctor: 'Dr. MoH Specialist', specialty: 'Referral Care', room: 'Building A', finalFee: '0 KHR (Free)', availableBeds: 18, referralStatus: 'OPEN' },
  ]);
  const [bookModal, setBookModal] = useState(false);
  const [selectedHospIdx, setSelectedHospIdx] = useState(0);
  const [selectedDay, setSelectedDay] = useState('Sun, 13 Dec');
  const [selectedTime, setSelectedTime] = useState('08:30 AM');
  const [bookNote, setBookNote] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchMembers().catch(() => ({} as Record<string, any>)),
      fetchAppointments().catch(() => []),
      fetchHospitals().catch(() => []),
    ]).then(([apiMembersMap, apiAppts, apiHospitals]) => {
      if (!active) return;
      if (Array.isArray(apiHospitals) && apiHospitals.length > 0) {
        const govNssf = apiHospitals.filter((h) => h.nssfFree !== false);
        setHospitals(govNssf.length > 0 ? govNssf : apiHospitals);
      }
      setMembersMap((prev) => {
        const next = { ...prev };
        for (const [keyRaw, am] of Object.entries(apiMembersMap || {})) {
          const key = (keyRaw === 'sokha' || keyRaw === 'mother' || keyRaw === 'child'
            ? keyRaw
            : null) as MemberId | null;
          if (!key || !am) continue;
          next[key] = {
            ...next[key],
            name: am.name || next[key].name,
            khmer: am.khmer || next[key].khmer,
            age: am.age || next[key].age,
            blood: am.blood || next[key].blood,
            coverage: am.coverage || next[key].coverage,
            records: am.records?.length ? am.records : next[key].records,
            labs: am.labs?.length
              ? am.labs.map((l: any) => ({
                  name: l.name,
                  date: l.date,
                  result: l.result,
                  status: (l.status === 'High' ? 'High' : 'Normal') as 'Normal' | 'High',
                }))
              : next[key].labs,
            meds: am.meds?.length ? am.meds : next[key].meds,
            bills: am.bills?.length
              ? am.bills.map((b: any) => ({
                  id: String(b.id),
                  desc: b.description || b.desc,
                  hospital: b.hospital,
                  date: b.date,
                  amount: b.amount,
                  paid: Boolean(b.paid),
                  khqrRef: b.khqrRef,
                }))
              : next[key].bills,
          };
        }
          if (apiAppts.length) {
            (['sokha', 'mother', 'child'] as MemberId[]).forEach((k) => {
              const matched = apiAppts.filter((a) => a.memberId === k);
              if (matched.length) {
                next[k] = {
                  ...next[k],
                  appointments: matched.map((a) => ({
                    id: String(a.id),
                    hospital: a.hospital,
                    doctor: a.doctor,
                    dept: a.specialty,
                    time: `${a.dateLabel} • ${a.time}`,
                    status: a.status,
                  })),
                };
              }
            });
          }
          return next;
        });
      }
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (params.member === 'sokha' || params.member === 'mother' || params.member === 'child') {
      setMemberId(params.member);
    }
    if (params.section) {
      setSection(params.section as SectionId);
    } else if (params.member) {
      setSection(null);
    }
  }, [params.section, params.member]);

  const m = membersMap[memberId];
  const sectionsList = m.isChild ? [...BASE_SECTIONS, ...CHILD_SECTIONS] : BASE_SECTIONS;
  const current = sectionsList.find((s) => s.id === section);

  const countFor = (id: SectionId) => {
    switch (id) {
      case 'appointments': return `${m.appointments.length}`;
      case 'bills': return `${m.bills.filter((b) => !b.paid).length} ${t('due', 'ត្រូវបង់')}`;
      case 'records': return `${m.records.length}`;
      case 'vaccines': return `${m.vaccines.filter((v) => v.done).length}/${m.vaccines.length}`;
      case 'labs': return `${m.labs.length}`;
      case 'prescriptions': return `${m.meds.filter((x) => x.active).length} ${t('active', 'កំពុងប្រើ')}`;
      case 'alerts': return m.alerts.length ? `${m.alerts.length}` : t('None', 'គ្មាន');
      case 'documents': return `${m.docs.length}`;
      default: return '';
    }
  };

  const renderDetail = () => {
    switch (section) {
      case 'appointments':
        return (
          <>
            <TouchableOpacity style={styles.primaryActionBtn} onPress={() => setBookModal(true)}>
              <Ionicons name="add-circle-outline" size={18} color="#FFF" />
              <Text style={styles.primaryActionTxt}>
                {t(`Book Government NSSF Visit for ${m.label}`, `កក់មន្ទីរពេទ្យរដ្ឋ (ប.ស.ស.) សម្រាប់ ${m.label}`)}
              </Text>
            </TouchableOpacity>
            {m.appointments.map((a) => (
              <View key={a.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text style={styles.itemTitle}>{a.doctor} • {a.dept}</Text>
                  <Badge
                    text={a.status}
                    color={a.status === 'Cancelled' ? '#B91C1C' : '#166534'}
                    bg={a.status === 'Cancelled' ? '#FEE2E2' : '#DCFCE7'}
                  />
                </View>
                <Text style={styles.itemSub}>{a.hospital}</Text>
                <Text style={styles.dateText}>{a.time}</Text>
                {a.status !== 'Cancelled' && (
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={styles.outlineBtn}
                      onPress={async () => {
                        const newDate = '18 Dec 2026';
                        const newTime = '02:00 PM';
                        const numId = Number(a.id);
                        if (!Number.isNaN(numId)) {
                          try {
                            await updateAppointmentStatus(numId, {
                              status: 'Doctor Updated',
                              dateLabel: newDate,
                              time: newTime,
                              note: 'Rescheduled from Mobile App',
                            });
                          } catch {
                            // Offline fallback
                          }
                        }
                        setMembersMap((prev) => ({
                          ...prev,
                          [memberId]: {
                            ...prev[memberId],
                            appointments: prev[memberId].appointments.map((ap) =>
                              ap.id === a.id
                                ? { ...ap, status: 'Doctor Updated', time: `${newDate} • ${newTime}` }
                                : ap
                            ),
                          },
                        }));
                        Alert.alert(
                          t('Rescheduled ✓', 'បានផ្លាស់ប្តូរម៉ោង ✓'),
                          `${a.hospital}\n${newDate} • ${newTime}`
                        );
                      }}>
                      <Text style={styles.outlineBtnTxt}>{t('Reschedule', 'ប្តូរម៉ោង')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={async () => {
                        const numId = Number(a.id);
                        if (!Number.isNaN(numId)) {
                          try {
                            await updateAppointmentStatus(numId, { status: 'Cancelled' });
                          } catch {
                            // Offline fallback
                          }
                        }
                        setMembersMap((prev) => ({
                          ...prev,
                          [memberId]: {
                            ...prev[memberId],
                            appointments: prev[memberId].appointments.map((ap) =>
                              ap.id === a.id ? { ...ap, status: 'Cancelled' } : ap
                            ),
                          },
                        }));
                        Alert.alert(t('Visit Cancelled', 'បានបោះបង់ការណាត់ជួប'), `${a.hospital} (${a.doctor})`);
                      }}>
                      <Text style={styles.cancelBtnTxt}>{t('Cancel', 'បោះបង់')}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </>
        );
      case 'bills':
        return m.bills.map((b) => (
          <View key={b.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.itemTitle}>{b.desc}</Text>
              <Badge text={b.paid ? t('Paid', 'បានបង់') : t('Unpaid', 'មិនទាន់បង់')} color={b.paid ? '#166534' : '#B91C1C'} bg={b.paid ? '#DCFCE7' : '#FEE2E2'} />
            </View>
            <Text style={styles.itemSub}>{b.hospital} • {b.date}</Text>
            <View style={styles.rowBetween}>
              <Text style={styles.billAmount}>{b.amount}</Text>
              {!b.paid ? (
                <TouchableOpacity style={styles.smallBtn}
                  onPress={async () => {
                    let refCode = `KHQR-${Math.floor(100000 + Math.random() * 899999)}`;
                    try {
                      const res = await payMedicalBill(b.id);
                      if (res?.khqrRef) refCode = res.khqrRef;
                    } catch {
                      // Offline fallback
                    }
                    setMembersMap((prev) => ({
                      ...prev,
                      [memberId]: {
                        ...prev[memberId],
                        bills: prev[memberId].bills.map((bill) =>
                          bill.id === b.id ? { ...bill, paid: true, khqrRef: refCode } : bill
                        ),
                      },
                    }));
                    Alert.alert(
                      t('Payment Receipt ✓', 'វិក្កយបត្របង់ប្រាក់ ✓'),
                      `${b.desc}\n${b.hospital}\n${t('Amount:', 'ទឹកប្រាក់៖')} ${b.amount}\n${t('KHQR Ref:', 'លេខយោង KHQR៖')} ${refCode}\n${t('Status: Paid & Synced to MoH Hub', 'ស្ថានភាព៖ បានបង់ និងបញ្ជូនទៅក្រសួង')}`
                    );
                  }}>
                  <Text style={styles.smallBtnText}>{t('Pay via KHQR', 'បង់តាម KHQR')}</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0' }]}
                  onPress={() =>
                    Alert.alert(
                      t('Official Payment Receipt', 'វិក្កយបត្របង់ប្រាក់ផ្លូវការ'),
                      `${b.desc}\n${b.hospital} • ${b.date}\n${t('Paid:', 'បានបង់៖')} ${b.amount}\n${t('KHQR Ref:', 'លេខយោង៖')} ${b.khqrRef || 'NSSF-0KHR-PASS'}`
                    )
                  }>
                  <Text style={[styles.smallBtnText, { color: '#057A55' }]}>{t('View Receipt', 'មើលវិក្កយបត្រ')}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ));
      case 'personal':
        return (
          <View style={styles.card}>
            <Row label="Full Name" value={m.name} />
            <Row label="Khmer Name" value={m.khmer} />
            <Row label="Date of Birth" value={`${m.dob} (${m.age})`} />
            <Row label="Gender" value={m.gender} />
            <Row label="Health ID" value={m.healthId} />
            <Row label="National ID" value={m.nationalId} />
            <Row label="Phone" value={m.phone} />
            <Row label="Address" value={m.address} />
            <Row label="Blood Type" value={m.blood} danger />
            <Row label="Coverage" value={m.coverage} />
            <Row label="Emergency Contact" value={m.emergency} />
          </View>
        );
      case 'records':
        return m.records.map((r, i) => (
          <View key={i} style={styles.card}>
            <Text style={styles.dateText}>{r.date}</Text>
            <Text style={styles.itemTitle}>{r.title}</Text>
            <Text style={styles.itemSub}>{r.doctor} • {r.hospital}</Text>
            <Text style={styles.noteText}>{r.note}</Text>
          </View>
        ));
      case 'vaccines':
        return m.vaccines.map((v, i) => (
          <View key={i} style={[styles.card, styles.rowCard]}>
            <View style={[styles.circleIcon, { backgroundColor: v.done ? '#DCFCE7' : '#FEF3C7' }]}>
              <Ionicons name={v.done ? 'checkmark' : 'time-outline'} size={18} color={v.done ? '#166534' : '#B45309'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{v.name}</Text>
              <Text style={styles.itemSub}>{v.dose} • {v.place}</Text>
            </View>
            <Badge text={v.date} color={v.done ? '#166534' : '#B45309'} bg={v.done ? '#F0FDF4' : '#FFFBEB'} />
          </View>
        ));
      case 'labs':
        return m.labs.map((l, i) => (
          <View key={i} style={[styles.card, styles.rowCard]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{l.name}</Text>
              <Text style={styles.itemSub}>{l.date}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Text style={styles.resultText}>{l.result}</Text>
              <Badge text={l.status} color={l.status === 'Normal' ? '#166534' : '#B91C1C'} bg={l.status === 'Normal' ? '#DCFCE7' : '#FEE2E2'} />
            </View>
          </View>
        ));
      case 'prescriptions':
        return m.meds.map((p, i) => (
          <View key={i} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.itemTitle}>{p.name}</Text>
              <Badge text={p.active ? 'Active' : 'Completed'} color={p.active ? '#166534' : '#64748B'} bg={p.active ? '#DCFCE7' : '#F1F5F9'} />
            </View>
            <Text style={styles.itemSub}>{p.dose} • {p.schedule}</Text>
            <View style={styles.rowBetween}>
              <Text style={styles.refillText}>Refills left: {p.refills}</Text>
              <TouchableOpacity
                style={[styles.smallBtn, p.refillRequested && { backgroundColor: '#64748B' }]}
                disabled={Boolean(p.refillRequested)}
                onPress={async () => {
                  const targetId = p.id ?? (i + 1);
                  try {
                    await requestPrescriptionRefill(targetId);
                  } catch {
                    // Offline fallback
                  }
                  setMembersMap((prev) => ({
                    ...prev,
                    [memberId]: {
                      ...prev[memberId],
                      meds: prev[memberId].meds.map((med, idx) =>
                        idx === i
                          ? { ...med, refillRequested: true, refills: Math.max(0, med.refills - 1) }
                          : med
                      ),
                    },
                  }));
                  Alert.alert(
                    t('Refill Requested ✓', 'បានស្នើបើកថ្នាំបន្ត ✓'),
                    `${p.name} refill sent for ${m.name} (Synced to MoH Hub)`
                  );
                }}>
                <Text style={styles.smallBtnText}>
                  {p.refillRequested ? t('Requested ✓', 'បានស្នើរួច ✓') : t('Request Refill', 'ស្នើបើកថ្នាំ')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ));
      case 'alerts':
        if (!m.alerts.length) {
          return (
            <View style={[styles.card, { alignItems: 'center', paddingVertical: 24 }]}>
              <Ionicons name="checkmark-circle-outline" size={34} color={GREEN} />
              <Text style={[styles.itemTitle, { marginTop: 6 }]}>No medical alerts</Text>
            </View>
          );
        }
        return m.alerts.map((a, i) => (
          <View key={i} style={[styles.card, styles.rowCard, { backgroundColor: '#FEF2F2', borderColor: '#FCA5A5' }]}>
            <Ionicons name="warning" size={20} color="#B91C1C" />
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{a.title}</Text>
              <Text style={styles.itemSub}>{a.detail}</Text>
            </View>
          </View>
        ));
      case 'documents':
        return m.docs.map((d, i) => (
          <TouchableOpacity key={i} style={[styles.card, styles.rowCard]} onPress={() => Alert.alert(d.title, 'Verified digital document')}>
            <Ionicons name="document-text-outline" size={20} color="#475569" />
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{d.title}</Text>
              <Text style={styles.itemSub}>{d.type} • {d.date}</Text>
            </View>
            <Ionicons name="download-outline" size={18} color={GREEN} />
          </TouchableOpacity>
        ));
      case 'birth':
        return m.birth ? (
          <View style={styles.card}>
            <Row label="Birth Hospital" value={m.birth.hospital} />
            <Row label="Birth Weight" value={m.birth.weight} />
            <Row label="Birth Length" value={m.birth.length} />
            <Row label="Delivery Type" value={m.birth.delivery} />
            <Row label="APGAR Score" value={m.birth.apgar} />
          </View>
        ) : null;
      case 'growth':
        return m.growth?.map((g, i) => (
          <View key={i} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.itemTitle}>{g.metric}</Text>
              <Text style={styles.dateText}>{g.value}</Text>
            </View>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${g.pct}%` }]} />
            </View>
            <Text style={styles.itemSub}>{g.percentile}</Text>
          </View>
        ));
      case 'schoolHealth':
        return m.schoolHealth?.map((s, i) => (
          <View key={i} style={styles.card}>
            <Text style={styles.dateText}>{s.date}</Text>
            <Text style={styles.itemTitle}>{s.check}</Text>
            <Text style={styles.itemSub}>Result: {s.result}</Text>
          </View>
        ));
      case 'schoolDental':
        return m.schoolDental?.map((s, i) => (
          <View key={i} style={styles.card}>
            <Text style={styles.dateText}>{s.date}</Text>
            <Text style={styles.itemTitle}>{s.check}</Text>
            <Text style={styles.itemSub}>Result: {s.result}</Text>
          </View>
        ));
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        {section ? (
          <TouchableOpacity style={styles.backBtn} onPress={() => setSection(null)}>
            <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 32 }} />
        )}
        <Text style={styles.headerTitle}>{current ? t(current.title, current.titleKm) : t('Care Circle & Profile', 'រង្វង់ថែទាំ និងប្រវត្តិរូប')}</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => { setAuthError(''); setReqId(''); setAuthModal(true); }}>
          <Ionicons name="person-add-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Care Circle Member Switcher */}
        <View style={{ height: 40 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.memberRow}>
          {(Object.keys(MEMBERS) as MemberId[]).map((id) => {
            const active = id === memberId;
            const chipLabel =
              id === 'sokha'
                ? t('Me', 'ខ្ញុំផ្ទាល់')
                : id === 'mother'
                  ? t('Mother', 'ម្តាយ')
                  : t('Child', 'កូន');
            return (
              <TouchableOpacity key={id} onPress={() => { setMemberId(id); setSection(null); }}
                style={[styles.memberChip, active && styles.memberChipActive]}>
                <Ionicons
                  name={id === 'child' ? 'happy-outline' : id === 'mother' ? 'heart-outline' : 'person-outline'}
                  size={14} color={active ? '#FFFFFF' : NAVY} />
                <Text style={[styles.memberChipText, active && { color: '#FFFFFF' }]}>{chipLabel}</Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity style={styles.addChip} onPress={() => { setAuthError(''); setReqId(''); setAuthModal(true); }}>
            <Ionicons name="lock-closed-outline" size={13} color={GREEN} />
            <Text style={styles.addChipTxt}>{t('+ Request Access', '+ ស្នើសុំសិទ្ធិ')}</Text>
          </TouchableOpacity>
          </ScrollView>
        </View>

        {section === null ? (
          <>
            {/* Profile + Authorisation Badge Card */}
            <View style={styles.profileCard}>
              <Image
                source={
                  memberId === 'sokha'
                    ? require('../../assets/images/bopha_avatar.jpg')
                    : memberId === 'mother'
                      ? require('../../assets/images/grandma_avatar.jpg')
                      : require('../../assets/images/child_avatar.jpg')
                }
                style={styles.avatar}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.profileName}>{m.name}</Text>
                <Text style={styles.profileSub}>{m.gender} • {m.age} • {m.healthId}</Text>
                <View style={styles.pillRow}>
                  <Badge text={`Blood ${m.blood}`} color="#B91C1C" bg="#FEE2E2" />
                  <Badge text={m.coverage} color="#166534" bg="#DCFCE7" />
                </View>
              </View>
            </View>

            {/* Caregiver Authorisation Banner */}
            <View style={styles.authBanner}>
              <Ionicons name="shield-checkmark" size={16} color={GREEN} />
              <Text style={styles.authBannerTxt}>{m.authBadge}</Text>
            </View>

            {/* Quick Caregiver Actions (for Mother / Child / Self) */}
            <View style={styles.quickGrid}>
              <TouchableOpacity style={styles.quickBtn} onPress={() => setSection('appointments')}>
                <Ionicons name="calendar-outline" size={18} color={GREEN} />
                <Text style={styles.quickTxt}>Appointments</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn} onPress={() => setSection('prescriptions')}>
                <Ionicons name="medkit-outline" size={18} color={GREEN} />
                <Text style={styles.quickTxt}>Refill Meds</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn} onPress={() => setSection('bills')}>
                <Ionicons name="card-outline" size={18} color={GREEN} />
                <Text style={styles.quickTxt}>Pay Bills</Text>
              </TouchableOpacity>
            </View>

            {/* Alert Banner */}
            {m.alerts.length > 0 && (
              <TouchableOpacity style={styles.alertBanner} onPress={() => setSection('alerts')}>
                <Ionicons name="warning" size={18} color="#B91C1C" />
                <Text style={styles.alertBannerText} numberOfLines={1}>{m.alerts[0].title}</Text>
                <Ionicons name="chevron-forward" size={16} color="#B91C1C" />
              </TouchableOpacity>
            )}

            {/* Monthly Doctor Visit & Latest Medical Record */}
            <View style={styles.summaryCard}>
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="calendar" size={16} color={GREEN} />
                  <Text style={styles.summaryHeading}>
                    {memberId === 'child' ? 'Next Doctor Visit' : 'Monthly Doctor Visit'}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setSection('appointments')}>
                  <Text style={styles.summaryLink}>See All</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.summaryMain}>
                {m.appointments[0]
                  ? `${m.appointments[0].time} • ${m.appointments[0].doctor}`
                  : 'No upcoming visit'}
              </Text>
              <Text style={styles.summarySub}>
                {memberId === 'mother'
                  ? 'Calmette • Every 12th (NSSF Free)'
                  : memberId === 'sokha'
                    ? 'Calmette • Every 10th (NSSF Free)'
                    : 'National Pediatric • NSSF Free'}
              </Text>

              <View style={styles.summaryDivider} />

              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="document-text" size={16} color={GREEN} />
                  <Text style={styles.summaryHeading}>{t('Latest Medical Record', 'កំណត់ត្រាវេជ្ជសាស្រ្តចុងក្រោយ')}</Text>
                </View>
                <TouchableOpacity onPress={() => setSection('records')}>
                  <Text style={styles.summaryLink}>{t('History', 'ប្រវត្តិ')}</Text>
                </TouchableOpacity>
              </View>
              {m.records[0] ? (
                <>
                  <Text style={styles.summaryMain}>
                    {m.records[0].date} • {m.records[0].title}
                  </Text>
                  <Text style={styles.summarySub}>{m.records[0].note}</Text>
                </>
              ) : null}
            </View>

            {/* Monthly Diabetes Care Tracker (Grandma Only • HSP4 Indicators 33-34) */}
            {memberId === 'mother' && (
              <View style={styles.summaryCard}>
                <View style={styles.rowBetween}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="pulse" size={16} color={GREEN} />
                    <Text style={styles.summaryHeading}>
                      {t('Monthly Diabetes Care Tracker', 'ការតាមដានជំងឺទឹកនោមផ្អែមប្រចាំខែ')}
                    </Text>
                  </View>
                  <Badge text={t('On Track', 'ទៀងទាត់')} color="#166534" bg="#DCFCE7" />
                </View>
                <View style={styles.trackerRow}>
                  <View style={styles.trackerBox}>
                    <Text style={styles.trackerLabel}>{t('BLOOD SUGAR', 'ជាតិស្ករ')}</Text>
                    <Text style={styles.trackerVal}>126 mg/dL</Text>
                  </View>
                  <View style={styles.trackerBox}>
                    <Text style={styles.trackerLabel}>{t('NEXT VISIT', 'ថ្ងៃណាត់បន្ទាប់')}</Text>
                    <Text style={styles.trackerVal}>{t('12 Dec', '១២ ធ្នូ')}</Text>
                  </View>
                  <View style={styles.trackerBox}>
                    <Text style={styles.trackerLabel}>{t('MED REFILL', 'ថ្នាំប្រចាំខែ')}</Text>
                    <Text style={styles.trackerVal}>{t('Ready', 'រួចរាល់')}</Text>
                  </View>
                </View>
              </View>
            )}

            {/* CamDX Data Consent & Access Log (HSP4 Strategy 20.2) */}
            <View style={styles.consentCard}>
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="lock-closed" size={15} color="#0369A1" />
                  <Text style={styles.consentHeading}>
                    {t('CamDX Data Consent & Access Log', 'សិទ្ធិអនុញ្ញាត និងប្រវត្តិទិន្នន័យ CamDX')}
                  </Text>
                </View>
              </View>
              <Text style={styles.consentSub}>
                {memberId === 'mother'
                  ? t(
                      '• Authorised Caregiver: MAO Socheata (Verified via CamDX)\n• Last Doctor Access: Dr. KEO Sophea • Tonle Basak Clinic (15-min QR Consent)',
                      '• អ្នកថែទាំដែលមានសិទ្ធិ៖ ម៉ៅ សុជាតា (ផ្ទៀងផ្ទាត់តាម CamDX)\n• គ្រូពេទ្យមើលចុងក្រោយ៖ វេជ្ជ. កែវ សុភា • គ្លីនិកទន្លេបាសាក់ (អនុញ្ញាត QR ១៥ នាទី)'
                    )
                  : t(
                      '• Data Owner: MAO Socheata (Protected by CamDX Consent)\n• Last Doctor Access: Dr. KEO Sophea • Tonle Basak Clinic (15-min QR Consent)',
                      '• ម្ចាស់ទិន្នន័យ៖ ម៉ៅ សុជាតា (ការពារដោយ CamDX Consent)\n• គ្រូពេទ្យមើលចុងក្រោយ៖ វេជ្ជ. កែវ សុភា • គ្លីនិកទន្លេបាសាក់ (អនុញ្ញាត QR ១៥ នាទី)'
                    )}
              </Text>
            </View>

            {/* Health & Child Sections List */}
            <View style={styles.listCard}>
              {sectionsList.map((s, i) => (
                <TouchableOpacity key={s.id} onPress={() => setSection(s.id)} activeOpacity={0.7}
                  style={[styles.listRow, i < sectionsList.length - 1 && styles.listDivider]}>
                  <View style={[styles.listIcon, { backgroundColor: s.bg }]}>
                    <Ionicons name={s.icon} size={18} color={s.tint} />
                  </View>
                  <Text style={styles.listTitle}>{t(s.title, s.titleKm)}</Text>
                  {countFor(s.id) !== '' && <Text style={styles.listCount}>{countFor(s.id)}</Text>}
                  <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : (
          <View style={{ gap: 10 }}>{renderDetail()}</View>
        )}
      </ScrollView>

      {/* Real Government NSSF Hospital Booking Modal */}
      <Modal visible={bookModal} transparent animationType="slide" onRequestClose={() => setBookModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { maxHeight: '85%' }]}>
            <View style={styles.rowBetween}>
              <Text style={styles.itemTitle}>
                {t('Select Government NSSF Hospital', 'ជ្រើសរើសមន្ទីរពេទ្យរដ្ឋ (ប.ស.ស.)')}
              </Text>
              <TouchableOpacity onPress={() => setBookModal(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 240 }} showsVerticalScrollIndicator={false}>
              <View style={{ gap: 8 }}>
                {hospitals.map((h, idx) => {
                  const selected = idx === selectedHospIdx;
                  return (
                    <TouchableOpacity
                      key={h.id}
                      onPress={() => setSelectedHospIdx(idx)}
                      style={[
                        styles.hospChoice,
                        selected && styles.hospChoiceSelected,
                      ]}>
                      <View style={styles.rowBetween}>
                        <Text style={styles.itemTitle}>{h.name}</Text>
                        <Badge
                          text={h.nssfFree ? t('NSSF • 0 KHR', 'ប.ស.ស. • ០ រៀល') : h.finalFee}
                          color={h.nssfFree ? '#166534' : '#B45309'}
                          bg={h.nssfFree ? '#DCFCE7' : '#FEF3C7'}
                        />
                      </View>
                      <Text style={styles.itemSub}>
                        {h.doctor} • {h.specialty} • {h.waitTime}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
              {['Sun, 13 Dec', 'Mon, 14 Dec', 'Tue, 15 Dec', 'Wed, 16 Dec', 'Thu, 17 Dec', 'Fri, 18 Dec', 'Sat, 19 Dec'].map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setSelectedDay(d)}
                  style={[styles.slotChip, selectedDay === d && styles.slotChipOn]}>
                  <Text style={[styles.slotChipTxt, selectedDay === d && { color: '#FFF' }]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
              {['07:30 AM', '08:30 AM', '09:30 AM', '10:30 AM', '01:30 PM', '02:30 PM', '03:30 PM', '04:30 PM'].map((tm) => (
                <TouchableOpacity
                  key={tm}
                  onPress={() => setSelectedTime(tm)}
                  style={[styles.slotChip, selectedTime === tm && styles.slotChipOn]}>
                  <Text style={[styles.slotChipTxt, selectedTime === tm && { color: '#FFF' }]}>{tm}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              value={bookNote}
              onChangeText={setBookNote}
              placeholder={t('Reason or symptom (optional)', 'មូលហេតុ ឬអាការៈ (បើមាន)')}
              placeholderTextColor="#94A3B8"
              style={styles.modalInput}
            />

            <TouchableOpacity
              style={styles.primaryActionBtn}
              disabled={bookingBusy}
              onPress={async () => {
                const chosen = hospitals[selectedHospIdx] ?? hospitals[0];
                if (!chosen) return;
                setBookingBusy(true);
                const personParam =
                  memberId === 'mother' ? 'Grandma (78)' : memberId === 'child' ? 'Dara (7)' : 'Me';
                let newId = String(Date.now());
                let synced = false;
                try {
                  const created = await createAppointment({
                    memberId,
                    person: personParam,
                    hospitalId: chosen.id,
                    hospital: chosen.name,
                    dateLabel: selectedDay,
                    time: selectedTime,
                    note: bookNote.trim() || undefined,
                  });
                  newId = String(created.id);
                  synced = true;
                } catch {
                  // Offline fallback
                }
                setMembersMap((prev) => ({
                  ...prev,
                  [memberId]: {
                    ...prev[memberId],
                    appointments: [
                      {
                        id: newId,
                        doctor: chosen.doctor,
                        dept: chosen.specialty,
                        hospital: chosen.name,
                        time: `${selectedDay} • ${selectedTime}`,
                        status: 'Confirmed',
                      },
                      ...prev[memberId].appointments,
                    ],
                  },
                }));
                setBookingBusy(false);
                setBookModal(false);
                setBookNote('');
                Alert.alert(
                  t('Appointment Booked ✓', 'បានកក់ពេទ្យជោគជ័យ ✓'),
                  `${chosen.name}\n${selectedDay} • ${selectedTime}\n${t('NSSF Coverage: 0 KHR (Free)', 'ប.ស.ស.៖ ០ រៀល (ឥតគិតថ្លៃ)')}${synced ? '\n✓ Synced to Hospital & MoH Web' : ''}`
                );
              }}>
              <Ionicons name="checkmark-circle-outline" size={18} color="#FFF" />
              <Text style={styles.primaryActionTxt}>
                {bookingBusy ? t('Booking...', 'កំពុងកក់...') : t('Confirm NSSF Booking', 'បញ្ជាក់ការកក់ពេទ្យ')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Caregiver Authorisation Request Modal (Privacy Guard Demo!) */}
      <Modal visible={authModal} transparent animationType="fade" onRequestClose={() => setAuthModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.itemTitle}>Request Care Circle Access</Text>
              <TouchableOpacity onPress={() => setAuthModal(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>
            <Text style={styles.itemSub}>
              You cannot view someone's medical records just by knowing their name. They must grant consent (via CamDigiKey) or legal guardianship must be verified.
            </Text>
            <TextInput
              value={reqId}
              onChangeText={(t) => { setReqId(t); setAuthError(''); }}
              placeholder="Enter Name or National ID (e.g., Dara)"
              placeholderTextColor="#94A3B8"
              style={styles.modalInput}
            />
            {authError ? (
              <View style={styles.errBox}>
                <Text style={styles.errTxt}>{authError}</Text>
              </View>
            ) : null}
            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={() => {
                if (!reqId.trim()) {
                  setAuthError('Please enter a National ID or Health ID to send a consent request.');
                  return;
                }
                setAuthError(
                  `Access Locked: "${reqId.trim()}" has NOT granted caregiver authorisation yet. A consent request has been sent to their CamDigiKey / mobile app.`
                );
              }}>
              <Ionicons name="lock-closed-outline" size={16} color="#FFF" />
              <Text style={styles.primaryActionTxt}>Send Authorisation Request</Text>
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
    backgroundColor: GREEN, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12,
  },
  backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  addBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  content: { flexGrow: 1, backgroundColor: '#F3F7F5', padding: 16, gap: 12, paddingBottom: 32 },

  memberRow: { flexDirection: 'row', gap: 8, paddingRight: 8 },
  memberChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 8,
    borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D1E5DD',
  },
  memberChipActive: { backgroundColor: GREEN, borderColor: GREEN },
  memberChipText: { fontSize: 12, fontWeight: '700', color: NAVY },
  addChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 20, backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#6EE7B7',
  },
  addChipTxt: { fontSize: 12, fontWeight: '700', color: GREEN },

  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#FFFFFF',
    borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#E2ECE9',
  },
  avatar: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: '#10B981' },
  avatarFallback: { backgroundColor: '#ECFDF5', alignItems: 'center', justifyContent: 'center' },
  profileName: { fontSize: 16, fontWeight: '800', color: NAVY },
  profileSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  pillRow: { flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '700' },

  authBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#ECFDF5',
    borderWidth: 1, borderColor: '#A7F3D0', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9,
  },
  authBannerTxt: { fontSize: 12, fontWeight: '700', color: '#065F46', flex: 1 },

  quickGrid: { flexDirection: 'row', gap: 8 },
  quickBtn: {
    flex: 1, backgroundColor: '#FFFFFF', borderRadius: 12, paddingVertical: 11,
    alignItems: 'center', gap: 4, borderWidth: 1, borderColor: '#D1E5DD',
  },
  quickTxt: { fontSize: 11, fontWeight: '700', color: NAVY },

  alertBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FEF2F2',
    borderWidth: 1, borderColor: '#FCA5A5', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
  },
  alertBannerText: { flex: 1, fontSize: 13, fontWeight: '700', color: '#991B1B' },
  trackerRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  trackerBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 9,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  trackerLabel: { fontSize: 9, fontWeight: '800', color: '#64748B', letterSpacing: 0.4 },
  trackerVal: { fontSize: 12, fontWeight: '800', color: NAVY, marginTop: 2 },
  consentCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    gap: 6,
  },
  consentHeading: { fontSize: 12, fontWeight: '800', color: '#0369A1' },
  consentSub: { fontSize: 11, color: '#0C4A6E', lineHeight: 17, fontWeight: '600' },

  listCard: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2ECE9', overflow: 'hidden' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  listDivider: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  listIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  listTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: NAVY },
  listCount: { fontSize: 12, fontWeight: '700', color: '#64748B' },

  card: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#E2ECE9', gap: 6 },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', gap: 12,
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  infoLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  infoValue: { fontSize: 13, color: NAVY, fontWeight: '700', flexShrink: 1, textAlign: 'right' },

  dateText: { fontSize: 11, fontWeight: '700', color: GREEN },
  itemTitle: { fontSize: 14, fontWeight: '700', color: NAVY },
  itemSub: { fontSize: 12, color: '#64748B' },
  noteText: { fontSize: 12, color: '#334155', lineHeight: 17 },
  resultText: { fontSize: 13, fontWeight: '800', color: NAVY },
  circleIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  refillText: { fontSize: 12, fontWeight: '700', color: GREEN },
  billAmount: { fontSize: 15, fontWeight: '800', color: NAVY },
  smallBtn: { backgroundColor: GREEN, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  smallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },

  primaryActionBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: GREEN, borderRadius: 12, paddingVertical: 13,
  },
  primaryActionTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  outlineBtn: { flex: 1, borderWidth: 1, borderColor: GREEN, borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  outlineBtnTxt: { color: GREEN, fontSize: 12, fontWeight: '700' },
  cancelBtn: { flex: 1, backgroundColor: '#FEF2F2', borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  cancelBtnTxt: { color: '#B91C1C', fontSize: 12, fontWeight: '700' },

  barTrack: { height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, overflow: 'hidden', marginVertical: 4 },
  barFill: { height: '100%', backgroundColor: GREEN, borderRadius: 4 },

  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(15, 39, 68, 0.55)', justifyContent: 'center', padding: 20,
  },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, gap: 12 },
  modalInput: {
    backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1',
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: NAVY,
  },
  errBox: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FCA5A5', borderRadius: 10, padding: 10 },
  errTxt: { fontSize: 12, fontWeight: '600', color: '#991B1B', lineHeight: 17 },

  summaryCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#D1E5DD', gap: 6,
  },
  summaryHeading: { fontSize: 13, fontWeight: '800', color: NAVY },
  summaryLink: { fontSize: 12, fontWeight: '700', color: GREEN },
  summaryMain: { fontSize: 13, fontWeight: '700', color: NAVY, marginTop: 2 },
  summarySub: { fontSize: 12, color: '#475569', lineHeight: 17 },
  summaryDivider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 6 },

  sosCard: {
    backgroundColor: '#FFF5F5', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#FECACA', gap: 8,
  },
  sosTitle: { fontSize: 13, fontWeight: '800', color: '#991B1B' },
  sosBloodPill: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  sosBloodTxt: { fontSize: 11, fontWeight: '800', color: '#B91C1C' },
  sosSub: { fontSize: 12, color: '#7F1D1D', lineHeight: 17 },
  sosBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    backgroundColor: '#DC2626', borderRadius: 10, paddingVertical: 10,
  },
  sosBtnTxt: { fontSize: 13, fontWeight: '800', color: '#FFFFFF' },
  hospChoice: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 10,
    backgroundColor: '#F8FAFC',
    gap: 4,
  },
  hospChoiceSelected: {
    borderColor: GREEN,
    backgroundColor: '#ECFDF5',
  },
  slotChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  slotChipOn: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  slotChipTxt: { fontSize: 12, fontWeight: '700', color: NAVY },
});
