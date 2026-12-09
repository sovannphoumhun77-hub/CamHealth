import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth-context';

export default function SettingsScreen() {
  const { signOut } = useAuth();
  const [khmerLang, setKhmerLang] = useState(false);
  const [biometricLock, setBiometricLock] = useState(true);
  const [voiceAlerts, setVoiceAlerts] = useState(true);
  const [largeText, setLargeText] = useState(false);
  const [queueAlerts, setQueueAlerts] = useState(true);
  const [familyAlerts, setFamilyAlerts] = useState(true);
  const [infoModal, setInfoModal] = useState<'consent' | 'hotlines' | null>(null);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Clean Green Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSub}>SECURITY, LANGUAGE & NOTIFICATIONS</Text>
        </View>

        <View style={styles.body}>
          {/* 1. Security & Privacy */}
          <Text style={styles.secTitle}>SECURITY & PRIVACY</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="shield-checkmark-outline" size={18} color="#057A55" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Biometric Consent Lock</Text>
                <Text style={styles.rowSub}>Require Face ID / Fingerprint for doctor access</Text>
              </View>
              <Switch
                value={biometricLock}
                onValueChange={setBiometricLock}
                trackColor={{ false: '#CBD5E1', true: '#057A55' }}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="phone-portrait-outline" size={18} color="#0284C7" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Bound SIM Card</Text>
                <Text style={styles.rowSub}>+855 12 345 678</Text>
              </View>
              <View style={styles.activePill}>
                <Text style={styles.activePillTxt}>Active</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.row}
              activeOpacity={0.7}
              onPress={() => setInfoModal('consent')}>
              <View style={[styles.iconBox, { backgroundColor: '#F5F3FF' }]}>
                <Ionicons name="document-lock-outline" size={18} color="#7C3AED" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>CamDX Access History</Text>
                <Text style={styles.rowSub}>View which hospitals accessed your records</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* 2. Language & Accessibility */}
          <Text style={styles.secTitle}>LANGUAGE & ACCESSIBILITY</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="language-outline" size={18} color="#D97706" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Khmer Language (ភាសាខ្មែរ)</Text>
                <Text style={styles.rowSub}>Switch app labels and menus to Khmer</Text>
              </View>
              <Switch
                value={khmerLang}
                onValueChange={setKhmerLang}
                trackColor={{ false: '#CBD5E1', true: '#057A55' }}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="volume-high-outline" size={18} color="#057A55" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Khmer Voice AI Reminders</Text>
                <Text style={styles.rowSub}>Speak medicine and queue alerts aloud</Text>
              </View>
              <Switch
                value={voiceAlerts}
                onValueChange={setVoiceAlerts}
                trackColor={{ false: '#CBD5E1', true: '#057A55' }}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#F1F5F9' }]}>
                <Ionicons name="text-outline" size={18} color="#334155" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Large Text for Seniors</Text>
                <Text style={styles.rowSub}>Increase font size across schedules & records</Text>
              </View>
              <Switch
                value={largeText}
                onValueChange={setLargeText}
                trackColor={{ false: '#CBD5E1', true: '#057A55' }}
              />
            </View>
          </View>

          {/* 3. Notifications & Care Circle */}
          <Text style={styles.secTitle}>NOTIFICATIONS & CARE CIRCLE</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#FFF1F2' }]}>
                <Ionicons name="notifications-outline" size={18} color="#E11D48" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Queue & Appointment Alerts</Text>
                <Text style={styles.rowSub}>Notify 1 day before & 3 patients before turn</Text>
              </View>
              <Switch
                value={queueAlerts}
                onValueChange={setQueueAlerts}
                trackColor={{ false: '#CBD5E1', true: '#057A55' }}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="people-outline" size={18} color="#057A55" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Care Circle Sync</Text>
                <Text style={styles.rowSub}>Share elderly & child reminders with family</Text>
              </View>
              <Switch
                value={familyAlerts}
                onValueChange={setFamilyAlerts}
                trackColor={{ false: '#CBD5E1', true: '#057A55' }}
              />
            </View>
          </View>

          {/* 4. Support & About */}
          <Text style={styles.secTitle}>SUPPORT & ABOUT</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.row}
              activeOpacity={0.7}
              onPress={() => setInfoModal('hotlines')}>
              <View style={[styles.iconBox, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="call-outline" size={18} color="#DC2626" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Emergency & NSSF Hotlines</Text>
                <Text style={styles.rowSub}>Ambulance 119 • MoH 115 • NSSF 1286</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#F1F5F9' }]}>
                <Ionicons name="information-circle-outline" size={18} color="#475569" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>CamHealth App</Text>
                <Text style={styles.rowSub}>Version 1.0.0 • CamDX Open API Ready</Text>
              </View>
            </View>
          </View>

          {/* Log Out */}
          <TouchableOpacity style={styles.logoutBtn} onPress={signOut} activeOpacity={0.85}>
            <Ionicons name="log-out-outline" size={18} color="#B91C1C" />
            <Text style={styles.logoutText}>Log Out & Lock Session</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Info Modal for CamDX Consent History / Emergency Hotlines */}
      <Modal
        visible={infoModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setInfoModal(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {infoModal === 'consent' ? 'CamDX Access History' : 'Cambodia Health Hotlines'}
              </Text>
              <TouchableOpacity onPress={() => setInfoModal(null)} hitSlop={10}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            {infoModal === 'consent' ? (
              <View style={styles.modalList}>
                <View style={styles.modalItem}>
                  <Text style={styles.modalItemTitle}>Calmette Hospital • Cardiology</Text>
                  <Text style={styles.modalItemSub}>Dr. Chan Dara viewed blood pressure & lab summary • Today, 09:15 AM</Text>
                </View>
                <View style={styles.modalItem}>
                  <Text style={styles.modalItemTitle}>Khmer-Soviet Friendship Hospital</Text>
                  <Text style={styles.modalItemSub}>Verified NSSF eligibility via CamDX • 04 Dec 2026</Text>
                </View>
              </View>
            ) : (
              <View style={styles.modalList}>
                <View style={styles.modalItem}>
                  <Text style={styles.modalItemTitle}>Emergency Ambulance: 119</Text>
                  <Text style={styles.modalItemSub}>24/7 nationwide medical emergency dispatch</Text>
                </View>
                <View style={styles.modalItem}>
                  <Text style={styles.modalItemTitle}>Ministry of Health (MoH): 115</Text>
                  <Text style={styles.modalItemSub}>Public health guidance and disease reporting</Text>
                </View>
                <View style={styles.modalItem}>
                  <Text style={styles.modalItemTitle}>NSSF Support Center: 1286</Text>
                  <Text style={styles.modalItemSub}>Social security & hospital coverage inquiries</Text>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setInfoModal(null)}>
              <Text style={styles.modalCloseTxt}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#057A55' },
  container: { flexGrow: 1, backgroundColor: '#F4F7F6', paddingBottom: 32 },
  header: {
    backgroundColor: '#057A55',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  headerSub: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D1FAE5',
    letterSpacing: 0.8,
    marginTop: 4,
  },
  body: { paddingHorizontal: 16, paddingTop: 16, gap: 10 },
  secTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.7,
    marginTop: 6,
    marginLeft: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 14, fontWeight: '700', color: '#0F2744' },
  rowSub: { fontSize: 11, color: '#64748B', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginLeft: 48 },
  activePill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  activePillTxt: { fontSize: 11, fontWeight: '700', color: '#166534' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 10,
  },
  logoutText: { fontSize: 14, fontWeight: '800', color: '#B91C1C' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#0F2744' },
  modalList: { gap: 10 },
  modalItem: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalItemTitle: { fontSize: 13, fontWeight: '700', color: '#0F2744' },
  modalItemSub: { fontSize: 12, color: '#64748B', marginTop: 3, lineHeight: 17 },
  modalCloseBtn: {
    backgroundColor: '#057A55',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCloseTxt: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
