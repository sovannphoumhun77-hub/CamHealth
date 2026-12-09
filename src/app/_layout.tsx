import { DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';

import AppTabs from '@/components/app-tabs';
import { AuthContext } from '@/components/auth-context';
import LoginScreen from '@/components/login-screen';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const [authenticated, setAuthenticated] = useState(false);

  return (
    <ThemeProvider value={DefaultTheme}>
      <AuthContext.Provider value={{ signOut: () => setAuthenticated(false) }}>
        {authenticated ? (
          <AppTabs />
        ) : (
          <LoginScreen onSuccess={() => setAuthenticated(true)} />
        )}
      </AuthContext.Provider>
    </ThemeProvider>
  );
}
