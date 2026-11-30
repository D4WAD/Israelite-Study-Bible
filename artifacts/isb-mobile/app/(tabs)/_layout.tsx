import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { Tabs } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { SymbolView } from 'expo-symbols';
import { useColors } from '@/hooks/useColors';
import { usePrefs } from '@/lib/prefs';
import { fonts } from '@/constants/colors';

type TabDef = { name: string; key: 'read' | 'search' | 'study' | 'library' | 'settings'; sf: string; sfOn: string; feather: React.ComponentProps<typeof Feather>['name'] };
const TABS: TabDef[] = [
  { name: 'index', key: 'read', sf: 'book', sfOn: 'book.fill', feather: 'book-open' },
  { name: 'search', key: 'search', sf: 'magnifyingglass', sfOn: 'magnifyingglass', feather: 'search' },
  { name: 'study', key: 'study', sf: 'calendar', sfOn: 'calendar', feather: 'calendar' },
  { name: 'library', key: 'library', sf: 'books.vertical', sfOn: 'books.vertical.fill', feather: 'layers' },
  { name: 'settings', key: 'settings', sf: 'gearshape', sfOn: 'gearshape.fill', feather: 'settings' },
];

function NativeTabLayout() {
  const { t } = usePrefs();
  const c = useColors();
  return (
    <NativeTabs tintColor={c.primary}>
      {TABS.map(tab => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={{ default: tab.sf as never, selected: tab.sfOn as never }} />
          <NativeTabs.Trigger.Label>{t[tab.key]}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const c = useColors();
  const { t } = usePrefs();
  const isIOS = Platform.OS === 'ios';
  const isWeb = Platform.OS === 'web';
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.mutedForeground,
        tabBarLabelStyle: { fontFamily: fonts.sansMedium, fontSize: 11 },
        tabBarStyle: {
          position: 'absolute', backgroundColor: isIOS ? 'transparent' : c.background,
          borderTopWidth: isWeb ? 1 : StyleSheet.hairlineWidth, borderTopColor: c.border, elevation: 0,
          ...(isWeb ? { height: 84 } : {}),
        },
        tabBarBackground: () => isIOS
          ? <BlurView intensity={100} tint={c.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          : <View style={[StyleSheet.absoluteFill, { backgroundColor: c.background }]} />,
      }}
    >
      {TABS.map(tab => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{
          title: t[tab.key],
          tabBarButtonTestID: `tab-${tab.key}`,
          tabBarIcon: ({ color }) => isIOS
            ? <SymbolView name={tab.sf as never} tintColor={color as string} size={23} />
            : <Feather name={tab.feather} size={21} color={color as string} />,
        }} />
      ))}
    </Tabs>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) return <NativeTabLayout />;
  return <ClassicTabLayout />;
}
