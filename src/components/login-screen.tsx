import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Mode = 'welcome' | 'login' | 'signup';
type SignupStep = 'details' | 'verify';
type FaceStatus = 'idle' | 'scanning' | 'camdx' | 'verified';

const GREEN = '#009A66';
const NAVY = '#2D3E50';

export default function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [mode, setMode] = useState<Mode>('welcome');
  const [signupStep, setSignupStep] = useState<SignupStep>('details');

  const [fullName, setFullName] = useState('Chan Bopha');
  const [email, setEmail] = useState('bopha.chan@gmail.com');
  const [password, setPassword] = useState('••••••••••');
  const [nationalId, setNationalId] = useState('010294857');
  const [nssfNumber, setNssfNumber] = useState('NSSF-KH-8849201');
  const [phone, setPhone] = useState('+855 12 345 678');

  const [idPhotoTaken, setIdPhotoTaken] = useState(false);
  const [nssfPhotoTaken, setNssfPhotoTaken] = useState(false);
  const [faceStatus, setFaceStatus] = useState<FaceStatus>('idle');

  const runFaceAndCamdxVerify = () => {
    if (faceStatus === 'scanning' || faceStatus === 'camdx') return;
    setFaceStatus('scanning');
    setTimeout(() => {
      setFaceStatus('camdx');
      setTimeout(() => {
        setFaceStatus('verified');
      }, 900);
    }, 900);
  };

  const resetSignup = () => {
    setMode('welcome');
    setSignupStep('details');
    setIdPhotoTaken(false);
    setNssfPhotoTaken(false);
    setFaceStatus('idle');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Top HealthHub-Style Curved Green Heart Hero */}
        <Image
          source={require('../../assets/images/healthhub_hero.png')}
          style={[styles.heroImage, mode === 'signup' && signupStep === 'verify' && { height: 150 }]}
          resizeMode="cover"
        />

        {/* Clean CamHealth Brand */}
        <View style={[styles.brandBlock, mode === 'signup' && signupStep === 'verify' && { marginBottom: 14 }]}>
          <View style={styles.brandRow}>
            <Text style={styles.brandCam}>Cam</Text>
            <Text style={styles.brandHealth}>Health</Text>
            <View style={styles.miniHeart}>
              <Text style={styles.miniHeartTxt}>+</Text>
            </View>
          </View>
        </View>

        {/* Mode 1: Clean Welcome (Only Log In & Sign Up) */}
        {mode === 'welcome' && (
          <View style={styles.actionArea}>
            <TouchableOpacity style={styles.primaryBtn} onPress={() => setMode('login')} activeOpacity={0.85}>
              <Text style={styles.primaryBtnTxt}>Log in</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => {
                setMode('signup');
                setSignupStep('details');
              }}
              activeOpacity={0.85}>
              <Text style={styles.secondaryBtnTxt}>
                Don&apos;t have an account? <Text style={styles.signupLink}>Sign up with National ID</Text>
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Mode 2: Existing Account Log In */}
        {mode === 'login' && (
          <View style={styles.formBox}>
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>Log in</Text>
              <TouchableOpacity onPress={() => setMode('welcome')}>
                <Text style={styles.backLink}>Back</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email address"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor="#94A3B8"
              secureTextEntry
              style={styles.input}
            />

            <TouchableOpacity style={styles.primaryBtn} onPress={onSuccess} activeOpacity={0.85}>
              <Text style={styles.primaryBtnTxt}>Log in</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Mode 3A: Sign Up Step 1 — Citizen Info, National ID & NSSF */}
        {mode === 'signup' && signupStep === 'details' && (
          <View style={styles.formBox}>
            <View style={styles.formHeader}>
              <View>
                <Text style={styles.formTitle}>Create Account</Text>
                <Text style={styles.stepSub}>Step 1 of 2 • Identity & NSSF Details</Text>
              </View>
              <TouchableOpacity onPress={resetSignup}>
                <Text style={styles.backLink}>Back</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Full Name (as on National ID)"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />
            <TextInput
              value={nationalId}
              onChangeText={setNationalId}
              placeholder="National ID Number"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />
            <TextInput
              value={nssfNumber}
              onChangeText={setNssfNumber}
              placeholder="NSSF Card Number (optional)"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Mobile Number (Active SIM)"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              style={styles.input}
            />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email address"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Create password"
              placeholderTextColor="#94A3B8"
              secureTextEntry
              style={styles.input}
            />

            <TouchableOpacity
              style={styles.greenBtn}
              onPress={() => setSignupStep('verify')}
              activeOpacity={0.85}>
              <Text style={styles.primaryBtnTxt}>Continue to Photo & Face Scan →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Mode 3B: Sign Up Step 2 — ID Photo, NSSF Photo & CamDX AI Face Scan */}
        {mode === 'signup' && signupStep === 'verify' && (
          <View style={styles.formBox}>
            <View style={styles.formHeader}>
              <View>
                <Text style={styles.formTitle}>CamDX & AI Verification</Text>
                <Text style={styles.stepSub}>Step 2 of 2 • Scan ID, NSSF & Face</Text>
              </View>
              <TouchableOpacity onPress={() => setSignupStep('details')}>
                <Text style={styles.backLink}>Edit Info</Text>
              </TouchableOpacity>
            </View>

            {/* 1. National ID Card Photo */}
            <TouchableOpacity
              style={[styles.captureCard, idPhotoTaken && styles.captureCardDone]}
              onPress={() => setIdPhotoTaken(true)}
              activeOpacity={0.8}>
              <View style={[styles.captureIcon, idPhotoTaken && { backgroundColor: '#DCFCE7' }]}>
                <Ionicons
                  name={idPhotoTaken ? 'checkmark-circle' : 'camera-outline'}
                  size={22}
                  color={GREEN}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.captureTitle}>
                  {idPhotoTaken ? 'National ID Photo Captured' : 'Take Photo of National ID Card'}
                </Text>
                <Text style={styles.captureSub}>
                  {idPhotoTaken
                    ? `OCR Ready • ID ${nationalId} • ${fullName}`
                    : 'Tap to capture front of your Cambodian ID'}
                </Text>
              </View>
              <Text style={styles.captureAction}>{idPhotoTaken ? 'Retake' : 'Camera'}</Text>
            </TouchableOpacity>

            {/* 2. NSSF Card Photo */}
            <TouchableOpacity
              style={[styles.captureCard, nssfPhotoTaken && styles.captureCardDone]}
              onPress={() => setNssfPhotoTaken(true)}
              activeOpacity={0.8}>
              <View style={[styles.captureIcon, nssfPhotoTaken && { backgroundColor: '#DCFCE7' }]}>
                <Ionicons
                  name={nssfPhotoTaken ? 'checkmark-circle' : 'card-outline'}
                  size={22}
                  color={GREEN}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.captureTitle}>
                  {nssfPhotoTaken ? 'NSSF Card Photo Captured' : 'Take Photo of NSSF Card'}
                </Text>
                <Text style={styles.captureSub}>
                  {nssfPhotoTaken
                    ? `NSSF Linked • ${nssfNumber || 'Active Member'}`
                    : 'Tap to scan NSSF card for free hospital visits'}
                </Text>
              </View>
              <Text style={styles.captureAction}>{nssfPhotoTaken ? 'Retake' : 'Camera'}</Text>
            </TouchableOpacity>

            {/* 3. Live AI Face Scan & CamDX Check */}
            <View style={styles.faceBox}>
              <View
                style={[
                  styles.faceRing,
                  faceStatus === 'verified' && styles.faceRingDone,
                ]}>
                {faceStatus === 'scanning' || faceStatus === 'camdx' ? (
                  <ActivityIndicator size="large" color={GREEN} />
                ) : (
                  <Ionicons
                    name={faceStatus === 'verified' ? 'shield-checkmark' : 'scan-outline'}
                    size={36}
                    color={GREEN}
                  />
                )}
              </View>

              <Text style={styles.faceTitle}>
                {faceStatus === 'idle' && 'AI Face Liveness & CamDX Check'}
                {faceStatus === 'scanning' && 'Scanning face & matching National ID...'}
                {faceStatus === 'camdx' && 'Verifying ID & NSSF via CamDX API...'}
                {faceStatus === 'verified' && 'Verified via AI & CamDX (99.4% Match)'}
              </Text>
              <Text style={styles.faceSub}>
                {faceStatus === 'verified'
                  ? `National ID (${nationalId}) & NSSF (${nssfNumber}) confirmed.`
                  : 'Center your face to verify you own the National ID and NSSF card.'}
              </Text>

              {faceStatus !== 'verified' ? (
                <TouchableOpacity
                  style={styles.scanBtn}
                  onPress={runFaceAndCamdxVerify}
                  activeOpacity={0.85}>
                  <Ionicons name="person-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.scanBtnTxt}>
                    {faceStatus === 'idle' ? 'Start AI Face Scan' : 'Verifying...'}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Complete Sign Up */}
            <TouchableOpacity
              style={[
                styles.greenBtn,
                faceStatus !== 'verified' && styles.greenBtnMuted,
              ]}
              onPress={() => {
                if (faceStatus !== 'verified') {
                  runFaceAndCamdxVerify();
                  return;
                }
                onSuccess();
              }}
              activeOpacity={0.85}>
              <Text style={styles.primaryBtnTxt}>
                {faceStatus === 'verified'
                  ? 'Complete Sign Up & Enter CamHealth'
                  : 'Verify Face & Continue'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: GREEN },
  container: { flexGrow: 1, backgroundColor: '#FFFFFF', paddingBottom: 32 },
  heroImage: { width: '100%', height: 250 },
  brandBlock: { alignItems: 'center', marginTop: 16, marginBottom: 24 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  brandCam: { fontSize: 30, fontWeight: '800', color: NAVY, letterSpacing: -0.5 },
  brandHealth: { fontSize: 30, fontWeight: '800', color: GREEN, letterSpacing: -0.5 },
  miniHeart: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  miniHeartTxt: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', marginTop: -1 },
  actionArea: { paddingHorizontal: 28, gap: 18, marginTop: 8 },
  primaryBtn: {
    backgroundColor: NAVY,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  greenBtn: {
    backgroundColor: GREEN,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  greenBtnMuted: {
    backgroundColor: '#6EE7B7',
  },
  primaryBtnTxt: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryBtn: { alignItems: 'center', paddingVertical: 6 },
  secondaryBtnTxt: { fontSize: 13, color: '#64748B' },
  signupLink: { color: GREEN, fontWeight: '700' },
  formBox: { paddingHorizontal: 22, gap: 11 },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  formTitle: { fontSize: 18, fontWeight: '800', color: NAVY },
  stepSub: { fontSize: 11, fontWeight: '600', color: '#64748B', marginTop: 2 },
  backLink: { fontSize: 13, fontWeight: '700', color: GREEN },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F1D34',
  },
  captureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 12,
  },
  captureCardDone: {
    backgroundColor: '#F0FDF4',
    borderColor: GREEN,
  },
  captureIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureTitle: { fontSize: 13, fontWeight: '800', color: NAVY },
  captureSub: { fontSize: 11, color: '#64748B', marginTop: 2 },
  captureAction: { fontSize: 12, fontWeight: '800', color: GREEN },
  faceBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  faceRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#ECFDF5',
    borderWidth: 2,
    borderColor: '#A7F3D0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceRingDone: {
    backgroundColor: '#DCFCE7',
    borderColor: GREEN,
  },
  faceTitle: { fontSize: 14, fontWeight: '800', color: NAVY, textAlign: 'center' },
  faceSub: { fontSize: 11, color: '#64748B', textAlign: 'center', lineHeight: 16 },
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: NAVY,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  scanBtnTxt: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
});
