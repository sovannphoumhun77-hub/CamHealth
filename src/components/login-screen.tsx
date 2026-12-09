import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Mode = 'welcome' | 'login' | 'signup';

export default function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [mode, setMode] = useState<Mode>('welcome');
  const [email, setEmail] = useState('sokha.hun@gmail.com');
  const [password, setPassword] = useState('••••••••••');
  const [nationalId, setNationalId] = useState('010294857');
  const [phone, setPhone] = useState('+855 12 345 678');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Top HealthHub-Style Curved Green Heart Hero */}
        <Image
          source={require('../../assets/images/healthhub_hero.png')}
          style={styles.heroImage}
          resizeMode="cover"
        />

        {/* Clean CamHealth Brand */}
        <View style={styles.brandBlock}>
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

            <TouchableOpacity style={styles.secondaryBtn} onPress={() => setMode('signup')} activeOpacity={0.85}>
              <Text style={styles.secondaryBtnTxt}>
                Don't have an account? <Text style={styles.signupLink}>Sign up with National ID</Text>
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

        {/* Mode 3: New Account Sign Up + Verify with National ID */}
        {mode === 'signup' && (
          <View style={styles.formBox}>
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>Sign up & Verify ID</Text>
              <TouchableOpacity onPress={() => setMode('welcome')}>
                <Text style={styles.backLink}>Back</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              value={nationalId}
              onChangeText={setNationalId}
              placeholder="National ID Number"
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

            <TouchableOpacity style={styles.greenBtn} onPress={onSuccess} activeOpacity={0.85}>
              <Text style={styles.primaryBtnTxt}>Verify National ID & Sign up</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#009A66' },
  container: { flexGrow: 1, backgroundColor: '#FFFFFF', paddingBottom: 32 },
  heroImage: { width: '100%', height: 270 },
  brandBlock: { alignItems: 'center', marginTop: 18, marginBottom: 28 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  brandCam: { fontSize: 30, fontWeight: '800', color: '#2D3E50', letterSpacing: -0.5 },
  brandHealth: { fontSize: 30, fontWeight: '800', color: '#009A66', letterSpacing: -0.5 },
  miniHeart: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#009A66',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  miniHeartTxt: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', marginTop: -1 },
  actionArea: { paddingHorizontal: 28, gap: 18, marginTop: 8 },
  primaryBtn: {
    backgroundColor: '#2D3E50',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  greenBtn: {
    backgroundColor: '#009A66',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryBtnTxt: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryBtn: { alignItems: 'center', paddingVertical: 6 },
  secondaryBtnTxt: { fontSize: 13, color: '#64748B' },
  signupLink: { color: '#009A66', fontWeight: '700' },
  formBox: { paddingHorizontal: 24, gap: 12 },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  formTitle: { fontSize: 18, fontWeight: '800', color: '#2D3E50' },
  backLink: { fontSize: 13, fontWeight: '700', color: '#009A66' },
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
});
