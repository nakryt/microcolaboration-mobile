import React, { useEffect } from 'react';
import type { ReactElement } from 'react';
import { useRouter, useSegments, useRootNavigationState } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '@/stores/useAuthStore';

// Inner component — only mounts when the navigator is ready.
// Calling useRouter() / useSegments() before the Stack navigator mounts
// throws "Attempted to navigate before mounting the Root Layout".
function AuthGateInner(): null {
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

    const atRootIndex = (segments as string[]).length === 0;

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/sign-in');
    } else if (isAuthenticated && inAuthGroup) {
      if (user?.hasCompletedOnboarding) {
        router.replace('/(tabs)/dashboard');
      } else {
        router.replace('/(onboarding)');
      }
    } else if (isAuthenticated && atRootIndex) {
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

// Outer shell — safe to render before the navigator mounts.
// Defers AuthGateInner (and its router hooks) until rootNavState.key is set.
export function AuthGate(): ReactElement | null {
  const rootNavState = useRootNavigationState();
  if (!rootNavState?.key) return null;
  return <AuthGateInner />;
}
