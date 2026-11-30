import React, { useEffect } from 'react';
import { installWebAlert } from '@/lib/web-alert';
import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Stack, useRouter } from 'expo-router';
import { attachNativeNotificationRouting, reconnectNativePush } from '@/lib/native-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Lora_400Regular, Lora_400Regular_Italic, Lora_500Medium, Lora_600SemiBold, useFonts } from '@expo-google-fonts/lora';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { queryClient } from '@/lib/api';
import { AuthProvider, useAuth } from '@/lib/auth';
import { PreferencesProvider, usePrefs } from '@/lib/prefs';
import { useColors } from '@/hooks/useColors';

installWebAlert();
SplashScreen.preventAutoHideAsync();

/** Inner root effect: runs only once the signed-in owner is known; re-runs (and cleans up) on owner change. */
function PushBridge() {
  const { user, ownerKey } = useAuth();
  const router = useRouter();
  const routerRef = React.useRef(router);
  routerRef.current = router;
  useEffect(() => {
    if (!user || !ownerKey) return;
    void reconnectNativePush().catch(() => undefined);
    const cleanup = attachNativeNotificationRouting(route => {
      const r = routerRef.current;
      if (route === '/study-plan') r.navigate('/study');
      else if (route === '/notifications') r.push('/notifications');
      else if (route === '/feasts') r.push('/feasts');
      else r.navigate('/');
    });
    return cleanup;
  }, [user, ownerKey]);
  return null;
}

function RootLayoutNav() {
  const { ownerKey } = useAuth();
  const c = useColors();
  return (
    <>
      <StatusBar style={c.isDark ? 'light' : 'dark'} />
      {/* Keyed by account owner so a previous user's local screen state is discarded. */}
      <Stack key={ownerKey ?? 'anonymous'} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="strongs/[number]" />
        <Stack.Screen name="dictionary" />
        <Stack.Screen name="crudens" />
        <Stack.Screen name="apocrypha" />
        <Stack.Screen name="bookmarks" />
        <Stack.Screen name="offline-library" />
        <Stack.Screen name="kings" />
        <Stack.Screen name="prophets" />
        <Stack.Screen name="laws" />
        <Stack.Screen name="disciples" />
        <Stack.Screen name="maps" />
        <Stack.Screen name="paul" />
        <Stack.Screen name="david" />
        <Stack.Screen name="yahawashi" />
        <Stack.Screen name="history" />
        <Stack.Screen name="music" />
        <Stack.Screen name="bible-ai" />
        <Stack.Screen name="community" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="clip-studio" />
        <Stack.Screen name="media-studio" />
        <Stack.Screen name="admin" />
        <Stack.Screen name="clean-check" />
        <Stack.Screen name="translator" />
        <Stack.Screen name="lashawan-qadash" />
        <Stack.Screen name="name-translator" />
        <Stack.Screen name="feasts" />
        <Stack.Screen name="study-plan" />
        <Stack.Screen name="study-progress" />
        <Stack.Screen name="customize" />
        <Stack.Screen name="privacy" />
        <Stack.Screen name="terms" />
        <Stack.Screen name="premium" options={{ presentation: 'modal' }} />
        <Stack.Screen name="account-deleted" options={{ gestureEnabled: false }} />
      </Stack>
      <PushBridge />
    </>
  );
}

function Gate({ fontsDone }: { fontsDone: boolean }) {
  const { ready } = usePrefs();
  useEffect(() => { if (fontsDone && ready) SplashScreen.hideAsync(); }, [fontsDone, ready]);
  if (!fontsDone || !ready) return null;
  return <RootLayoutNav />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold,
    Lora_400Regular, Lora_400Regular_Italic, Lora_500Medium, Lora_600SemiBold,
  });
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <PreferencesProvider>
              <GestureHandlerRootView style={{ flex: 1 }}>
                <KeyboardProvider>
                  <Gate fontsDone={fontsLoaded || !!fontError} />
                </KeyboardProvider>
              </GestureHandlerRootView>
            </PreferencesProvider>
          </AuthProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
