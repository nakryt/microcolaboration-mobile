if (__DEV__) {
  require('../ReactotronConfig');
}
import 'react-native-gesture-handler';
import '@/shared/i18n';
import { Toast } from '@/components/ui';
import '../global.css';

import { useEffect } from 'react';
import { useLanguageStore } from '@/stores/useLanguageStore';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { QueryProvider } from '@/shared/providers/QueryProvider';
import { AuthProvider } from '@/shared/providers/AuthProvider';
import { AuthGate } from '@/shared/providers/AuthGate';
import { usePushNotifications } from '@/shared/hooks/usePushNotifications';

SplashScreen.preventAutoHideAsync();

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
  usePushNotifications();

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
              <Stack.Screen name="business" />
              <Stack.Screen name="analytics" />
              <Stack.Screen name="vouchers" />
              <Stack.Screen name="campaigns" />
              <Stack.Screen name="matches/[partnerId]" />
              <Stack.Screen name="chat" />
              <Stack.Screen name="how-it-works" />
              <Stack.Screen name="qr-scanner" />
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
