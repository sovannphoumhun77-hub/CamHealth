import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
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
import { useLang } from '@/components/language-context';
import { ApiAuditLog, fetchAuditLogs } from '@/services/camhealthApi';

export default function SettingsScreen() {
  const { signOut } = useAuth();
  const { lang, toggleLang, t } = useLang();
  const khmerLang = lang === 'km';
  const [biometricLock, setBiometricLock] = useState(true);
  const [voiceAlerts, setVoiceAlerts] = useState(true);
  const [largeText, setLargeText] = useState(false);
  const [queueAlerts, setQueueAlerts] = useState(true);
  const [familyAlerts, setFamilyAlerts] = useState(true);
  const [infoModal, setInfoModal] = useState<'consent' | 'hotlines' | null>(null);
  const [auditLogs, setAuditLogs] = useState<ApiAuditLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const loadAuditLogs = () => {
    setLogsLoading(true);
    fetchAuditLogs()
      .then((logs) => {
        if (Array.isArray(logs)) {
          setAuditLogs(logs.slice(0, 6));
        }
      })
      .catch(() => {})
      .finally(() => setLogsLoading(false));
  };

  useEffect(() => {
    loadAuditLogs();
  }, []);

  useEffect(() => {
    if (infoModal === 'consent') {
      loadAuditLogs();
    }
  }, [infoModal]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Clean Green Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('Settings', 'ការកំណត់')}</Text>
          <Text style={styles.headerSub}>
            {t('SECURITY, LANGUAGE & NOTIFICATIONS', 'សុវត្ថិភាព ភាសា និងការជូនដំណឹង')}
          </Text>
        </View>

        <View style={styles.body}>
          {/* 1. Security & Privacy */}
          <Text style={styles.secTitle}>{t('SECURITY & PRIVACY', 'សុវត្ថិភាព និងភាពឯកជន')}</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="shield-checkmark-outline" size={18} color="#057A55" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>
                  {t('Biometric Consent Lock', 'ការចាក់សោដោយស្កេនមុខ/ម្រាមដៃ')}
                </Text>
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
                <Text style={styles.rowTitle}>{t('Bound SIM Card', 'ស៊ីមកាតដែលបានភ្ជាប់')}</Text>
                <Text style={styles.rowSub}>+855 12 345 678</Text>
              </View>
              <View style={styles.activePill}>
                <Text style={styles.activePillTxt}>{t('Active', 'កំពុងប្រើ')}</Text>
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
                <Text style={styles.rowTitle}>
                  {t('CamDX Access History', 'ប្រវត្តិចូលមើលទិន្នន័យ CamDX')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* 2. Language & Accessibility */}
          <Text style={styles.secTitle}>
            {t('LANGUAGE & ACCESSIBILITY', 'ភាសា និងភាពងាយស្រួលប្រើប្រាស់')}
          </Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="language-outline" size={18} color="#D97706" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>
                  {t('Khmer Language (ភាសាខ្មែរ)', 'ភាសាខ្មែរ (Khmer Language)')}
                </Text>
              </View>
              <Switch
                value={khmerLang}
                onValueChange={toggleLang}
                trackColor={{ false: '#CBD5E1', true: '#057A55' }}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="volume-high-outline" size={18} color="#057A55" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>
                  {t('Khmer Voice AI Reminders', 'សំឡេង AI រំលឹកជាភាសាខ្មែរ')}
                </Text>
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
                <Text style={styles.rowTitle}>
                  {t('Large Text for Seniors', 'អក្សរធំសម្រាប់មនុស្សចាស់')}
                </Text>
              </View>
              <Switch
                value={largeText}
                onValueChange={setLargeText}
                trackColor={{ false: '#CBD5E1', true: '#057A55' }}
              />
            </View>
          </View>

          {/* 3. Notifications & Care Circle */}
          <Text style={styles.secTitle}>
            {t('NOTIFICATIONS & CARE CIRCLE', 'ការជូនដំណឹង និងរង្វង់ថែទាំគ្រួសារ')}
          </Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#FFF1F2' }]}>
                <Ionicons name="notifications-outline" size={18} color="#E11D48" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>
                  {t('Queue & Appointment Alerts', 'ដំណឹងលេខរង់ចាំ និងថ្ងៃណាត់ជួប')}
                </Text>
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
                <Text style={styles.rowTitle}>
                  {t('Care Circle Sync', 'ភ្ជាប់ទិន្នន័យរង្វង់ថែទាំគ្រួសារ')}
                </Text>
              </View>
              <Switch
                value={familyAlerts}
                onValueChange={setFamilyAlerts}
                trackColor={{ false: '#CBD5E1', true: '#057A55' }}
              />
            </View>
          </View>

          {/* 4. Support & About */}
          <Text style={styles.secTitle}>{t('SUPPORT & ABOUT', 'ជំនួយ និងអំពីកម្មវិធី')}</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.row}
              activeOpacity={0.7}
              onPress={() => setInfoModal('hotlines')}>
              <View style={[styles.iconBox, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="call-outline" size={18} color="#DC2626" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>
                  {t('Emergency & NSSF Hotlines', 'លេខទូរស័ព្ទសង្គ្រោះបន្ទាន់ និង ប.ស.ស.')}
                </Text>
                <Text style={styles.rowSub}>
                  {t('Ambulance 119 • MoH 115 • NSSF 1286', 'សង្គ្រោះ ១១៩ • ក្រសួងសុខាភិបាល ១១៥ • ប.ស.ស. ១២៨៦')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#F1F5F9' }]}>
                <Ionicons name="information-circle-outline" size={18} color="#475569" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{t('CamHealth App', 'កម្មវិធី CamHealth')}</Text>
                <Text style={styles.rowSub}>
                  {t('Version 1.0.0 • CamDX Open API Ready', 'កំណែ 1.0.0 • រួចរាល់សម្រាប់ CamDX Open API')}
                </Text>
              </View>
            </View>
          </View>

          {/* Log Out */}
          <TouchableOpacity style={styles.logoutBtn} onPress={signOut} activeOpacity={0.85}>
            <Ionicons name="log-out-outline" size={18} color="#B91C1C" />
            <Text style={styles.logoutText}>
              {t('Log Out & Lock Session', 'ចាកចេញ និងចាក់សោគណនី')}
            </Text>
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
                {infoModal === 'consent'
                  ? t('CamDX Access History', 'ប្រវត្តិការចូលប្រើប្រាស់ CamDX')
                  : t('Cambodia Health Hotlines', 'លេខទូរស័ព្ទសុខាភិបាលកម្ពុជា')}
              </Text>
              <TouchableOpacity onPress={() => setInfoModal(null)} hitSlop={10}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            {infoModal === 'consent' ? (
              <View style={styles.modalList}>
                {logsLoading && auditLogs.length === 0 ? (
                  <View style={styles.modalItem}>
                    <Text style={styles.modalItemTitle}>
                      {t('Loading CamDX access logs…', 'កំពុងទាញយកប្រវត្តិចូលមើល CamDX…')}
                    </Text>
                  </View>
                ) : auditLogs.length > 0 ? (
                  auditLogs.map((log) => (
                    <View key={log.id} style={styles.modalItem}>
                      <Text style={styles.modalItemTitle}>
                        {log.hospitalTitle || log.hospitalName}
                      </Text>
                      <Text style={styles.modalItemSub}>
                        {`${log.detail} • ${log.timestampLabel}`}
                      </Text>
                    </View>
                  ))
                ) : (
                  <View style={styles.modalItem}>
                    <Text style={styles.modalItemTitle}>
                      {t('Zero-Trust Protection Active', 'ប្រព័ន្ធការពារសុវត្ថិភាពកំពុងដំណើរការ')}
                    </Text>
                    <Text style={styles.modalItemSub}>
                      {t(
                        'No unapproved hospital access recorded. Only QR/Fingerprint consent grants temporary 15-min access.',
                        'មិនទាន់មានការចូលមើលពីមន្ទីរពេទ្យទេ។ មានតែការស្កេន QR ឬម្រាមដៃប៉ុណ្ណោះដែលអនុញ្ញាតឱ្យមើល ១៥ នាទី។'
                      )}
                    </Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.modalList}>
                <View style={styles.modalItem}>
                  <Text style={styles.modalItemTitle}>
                    {t('Emergency Ambulance: 119', 'រថយន្តសង្គ្រោះបន្ទាន់៖ ១១៩')}
                  </Text>
                  <Text style={styles.modalItemSub}>
                    {t(
                      '24/7 nationwide medical emergency dispatch',
                      'សេវាសង្គ្រោះបន្ទាន់ទូទាំងប្រទេស ២៤/៧'
                    )}
                  </Text>
                </View>
                <View style={styles.modalItem}>
                  <Text style={styles.modalItemTitle}>
                    {t('Ministry of Health (MoH): 115', 'ក្រសួងសុខាភិបាល៖ ១១៥')}
                  </Text>
                  <Text style={styles.modalItemSub}>
                    {t(
                      'Public health guidance and disease reporting',
                      'ការណែនាំសុខភាពសាធារណៈ និងរាយការណ៍ជំងឺ'
                    )}
                  </Text>
                </View>
                <View style={styles.modalItem}>
                  <Text style={styles.modalItemTitle}>
                    {t('NSSF Support Center: 1286', 'មជ្ឈមណ្ឌលជំនួយ ប.ស.ស.៖ ១២៨៦')}
                  </Text>
                  <Text style={styles.modalItemSub}>
                    {t(
                      'Social security & hospital coverage inquiries',
                      'ព័ត៌មានអំពីរបបសន្តិសុខសង្គម និងការព្យាបាលនៅមន្ទីរពេទ្យ'
                    )}
                  </Text>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setInfoModal(null)}>
              <Text style={styles.modalCloseTxt}>{t('Done', 'រួចរាល់')}</Text>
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
