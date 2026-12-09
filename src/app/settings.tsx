import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth-context';

export default function SettingsScreen() {
  const { signOut } = useAuth();
  const [khmerLang, setKhmerLang] = useState(false);
  const [biometricLock, setBiometricLock] = useState(true);
  const [voiceAlerts, setVoiceAlerts] = useState(true);
  const [familyAlerts, setFamilyAlerts] = useState(true);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Official Green Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile & Settings</Text>
          <Text style={styles.headerSub}>CAMDX ACCOUNT  •  SECURITY & PREFERENCES</Text>
        </View>

        <View style={styles.body}>
          {/* Citizen Profile Card */}
          <View style={styles.card}>
            <View style={styles.profileRow}>
              <Image source={require('../../assets/images/sokha_avatar.jpg')} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>HUN SOKHA</Text>
                <Text style={styles.meta}>Health ID: KHM-2026-0841</Text>
                <Text style={styles.meta}>sokha.hun@camhealth.gov.kh</Text>
              </View>
              <View style={styles.verifiedPill}>
                <Text style={styles.verifiedTxt}>CAMDX ✓</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Bound SIM Card</Text>
              <Text style={styles.infoValue}>+855 12 345 678 (Active)</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Eligibility</Text>
              <Text style={styles.infoValue}>NSSF Member • Blood O+</Text>
            </View>
          </View>

          {/* Preferences & Security */}
          <Text style={styles.secTitle}>Security & Preferences</Text>
          <View style={styles.card}>
            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Khmer Language (ភាសាខ្មែរ)</Text>
                <Text style={styles.toggleSub}>Switch interface and labels to Khmer</Text>
              </View>
              <Switch value={khmerLang} onValueChange={setKhmerLang} trackColor={{ true: '#057A55' }} />
            </View>
            <View style={styles.divider} />

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Biometric Consent Lock</Text>
                <Text style={styles.toggleSub}>Require FaceID / Fingerprint for doctor access</Text>
              </View>
              <Switch value={biometricLock} onValueChange={setBiometricLock} trackColor={{ true: '#057A55' }} />
            </View>
            <View style={styles.divider} />

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Khmer Voice AI Reminders</Text>
                <Text style={styles.toggleSub}>Speak medicine and queue alerts aloud</Text>
              </View>
              <Switch value={voiceAlerts} onValueChange={setVoiceAlerts} trackColor={{ true: '#057A55' }} />
            </View>
            <View style={styles.divider} />

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Family Caregiver Notifications</Text>
                <Text style={styles.toggleSub}>Sync elderly & baby alerts with family</Text>
              </View>
              <Switch value={familyAlerts} onValueChange={setFamilyAlerts} trackColor={{ true: '#057A55' }} />
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutBtn} onPress={signOut} activeOpacity={0.85}>
            <Text style={styles.logoutText}>Log Out & Lock Session</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#057A55' },
  container: { flexGrow: 1, backgroundColor: '#F3F7F5', paddingBottom: 28 },
  header: {
    backgroundColor: '#057A55',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  headerSub: { fontSize: 10, fontWeight: '700', color: '#D1FAE5', letterSpacing: 0.7, marginTop: 3 },
  body: { padding: 18, gap: 12 },
  secTitle: { fontSize: 14, fontWeight: '800', color: '#0F2744', marginTop: 4 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    borderWidth: 1,
    borderColor: '#D1E5DD',
    gap: 11,
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    borderWidth: 2, borderColor: '#10B981',
  },
  name: { fontSize: 15, fontWeight: '800', color: '#0F2744' },
  meta: { fontSize: 11, color: '#475569', marginTop: 1 },
  verifiedPill: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 5 },
  verifiedTxt: { fontSize: 10, fontWeight: '800', color: '#166534' },
  divider: { height: 1, backgroundColor: '#E2E8F0' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  infoLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  infoValue: { fontSize: 12, color: '#0F2744', fontWeight: '700' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  toggleTitle: { fontSize: 13, fontWeight: '700', color: '#0F2744' },
  toggleSub: { fontSize: 11, color: '#64748B', marginTop: 1 },
  logoutBtn: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  logoutText: { fontSize: 14, fontWeight: '800', color: '#B91C1C' },
});
