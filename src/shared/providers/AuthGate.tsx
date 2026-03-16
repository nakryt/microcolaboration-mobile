import { useEffect } from 'react';
import { useRouter, useSegments, useRootNavigationState } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '@/stores/useAuthStore';

export function AuthGate(): null {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();
  const rootNavState = useRootNavigationState();

  useEffect(() => {
    if (isLoading) return;
    // Wait until the root navigator is mounted and ready
    if (!rootNavState?.key) return;

    void SplashScreen.hideAsync();

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboardingGroup = segments[0] === '(onboarding)';
    const inPublicGroup = segments[0] === 'r' || segments[0] === 'v';

    if (inPublicGroup) return;

    const inTabsGroup = segments[0] === '(tabs)';
    const atRootIndex = segments.length === 0;

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/sign-in');
    } else if (isAuthenticated && inAuthGroup) {
      if (user?.hasCompletedOnboarding) {
        router.replace('/(tabs)/dashboard');
      } else {
        router.replace('/(onboarding)');
      }
    } else if (isAuthenticated && atRootIndex) {
      // Only redirect from blank root index screen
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
  }, [isAuthenticated, isLoading, segments, router, user, rootNavState?.key]);

  return null;
}
