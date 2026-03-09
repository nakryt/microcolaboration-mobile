import '@/shared/i18n';
import { Toast } from '@/components/ui';
import '../global.css';

import { useEffect } from 'react';
import { useLanguageStore } from '@/stores/useLanguageStore';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { QueryProvider } from '@/shared/providers/QueryProvider';
import { AuthProvider } from '@/shared/providers/AuthProvider';
import { useAuthStore } from '@/stores/useAuthStore';

SplashScreen.preventAutoHideAsync();

function AuthGate() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;

    void SplashScreen.hideAsync();

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboardingGroup = segments[0] === '(onboarding)';
    const inPublicGroup = segments[0] === 'r' || segments[0] === 'v';

    if (inPublicGroup) return;

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/sign-in');
    } else if (isAuthenticated && inAuthGroup) {
      if (user?.hasCompletedOnboarding) {
        router.replace('/(tabs)/dashboard');
      } else {
        router.replace('/(onboarding)');
      }
    } else if (
      isAuthenticated &&
      !inOnboardingGroup &&
      !inAuthGroup &&
      !user?.hasCompletedOnboarding
    ) {
      router.replace('/(onboarding)');
    }
  }, [isAuthenticated, isLoading, segments, router, user]);

  return null;
}

function LanguageInit() {
  const { language, setLanguage } = useLanguageStore();
  useEffect(() => {
    void setLanguage(language);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryProvider>
          <AuthProvider>
            <LanguageInit />
            <AuthGate />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(onboarding)" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="analytics" />
              <Stack.Screen name="vouchers" />
              <Stack.Screen name="qr-scanner" options={{ headerShown: false }} />
              <Stack.Screen name="qr-result" />
              <Stack.Screen name="r/[code]" />
              <Stack.Screen name="v/[claimToken]" />
              <Stack.Screen name="+not-found" />
            </Stack>
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
            <Toast />
          </AuthProvider>
        </QueryProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
