import {
  NotoSansKhmer_600SemiBold,
  NotoSansKhmer_700Bold,
} from '@expo-google-fonts/noto-sans-khmer';
import { DefaultTheme, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Platform, Text } from 'react-native';

import AppTabs from '@/components/app-tabs';
import { AuthContext } from '@/components/auth-context';
import { Lang, LanguageContext } from '@/components/language-context';
import LoginScreen from '@/components/login-screen';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const [authenticated, setAuthenticated] = useState(false);
  const [lang, setLang] = useState<Lang>('en');

  const [fontsLoaded, fontError] = useFonts({
    NotoSansKhmer_600SemiBold,
    NotoSansKhmer_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.body.dataset.lang = lang;
    } else {
      const TextAny = Text as unknown as { defaultProps?: { style?: unknown } };
      TextAny.defaultProps = TextAny.defaultProps || {};
      TextAny.defaultProps.style =
        lang === 'km' ? { fontFamily: 'NotoSansKhmer_600SemiBold' } : undefined;
    }
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'km' : 'en'));
  const t = (en: string, km: string) => (lang === 'km' ? km : en);

  return (
    <ThemeProvider value={DefaultTheme}>
      <LanguageContext.Provider value={{ lang, toggleLang, t }}>
        <AuthContext.Provider value={{ signOut: () => setAuthenticated(false) }}>
          {authenticated ? (
            <AppTabs />
          ) : (
            <LoginScreen onSuccess={() => setAuthenticated(true)} />
          )}
        </AuthContext.Provider>
      </LanguageContext.Provider>
    </ThemeProvider>
  );
}
