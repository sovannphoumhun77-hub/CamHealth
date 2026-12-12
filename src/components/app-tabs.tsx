import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLang } from '@/components/language-context';

export default function AppTabs() {
  const insets = useSafeAreaInsets();
  const { lang, t } = useLang();
  const bottomPad = Math.max(insets.bottom, 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#057A55',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E2E8F0',
          height: 62 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          fontFamily: lang === 'km' ? 'NotoSansKhmer_700Bold' : undefined,
          lineHeight: 16,
          paddingBottom: 2,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('Home', 'ទំព័រដើម'),
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={21} color={focused ? '#057A55' : '#64748B'} />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: t('Hospitals', 'មន្ទីរពេទ្យ'),
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? 'location' : 'location-outline'} size={21} color={focused ? '#057A55' : '#64748B'} />
          ),
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: t('Schedule', 'កាលវិភាគ'),
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={21} color={focused ? '#057A55' : '#64748B'} />
          ),
        }}
      />
      <Tabs.Screen
        name="records"
        options={{
          title: t('Profile', 'ប្រវត្តិរូប'),
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? 'document-text' : 'document-text-outline'} size={21} color={focused ? '#057A55' : '#64748B'} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('Settings', 'ការកំណត់'),
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? 'settings' : 'settings-outline'} size={21} color={focused ? '#057A55' : '#64748B'} />
          ),
        }}
      />
      <Tabs.Screen name="ai" options={{ href: null }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
