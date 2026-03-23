import { useCallback, useRef, useState } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useToastStore } from '@/stores/useToastStore';
import { setToken } from '@/shared/api/token';
import { authService } from '../services/auth.service';
import type { UserProfileResponse } from '@/shared/types/auth';

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';

export function useGoogleSignIn() {
  const [isLoading, setIsLoading] = useState(false);
  const { setUser } = useAuthStore();
  const show = useToastStore((s) => s.show);
  const configured = useRef(false);

  const signIn = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      // Lazy import — the native module is only resolved when called,
      // so the app won't crash at startup if a native rebuild hasn't happened yet.
      const { GoogleSignin, statusCodes } = await import(
        '@react-native-google-signin/google-signin'
      );

      if (!configured.current) {
        GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
        configured.current = true;
      }

      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();

      if (!response.data?.idToken) {
        show('Не вдалося отримати токен Google.', 'error');
        return;
      }

      const result = await authService.googleAuth(response.data.idToken);
      if (!result.ok) {
        show(result.error ?? 'Помилка входу через Google.', 'error');
        return;
      }

      const { accessToken, refreshToken } = result.data.data;
      await setToken(accessToken, refreshToken);

      const profileResult = await authService.getProfile();
      if (profileResult.ok) {
        const p = profileResult.data as UserProfileResponse;
        setUser({
          id: p.id,
          email: p.email,
          name: p.name,
          businessId: p.businessId,
          hasCompletedOnboarding: p.hasCompletedOnboarding,
        });
      } else {
        const { id, email, name } = result.data.data;
        setUser({ id, email, name: name ?? null, businessId: null, hasCompletedOnboarding: false });
      }
    } catch (error: unknown) {
      if (isGoogleSignInError(error)) {
        const { statusCodes } = await import('@react-native-google-signin/google-signin');
        if (error.code === statusCodes.SIGN_IN_CANCELLED) return;
        if (error.code === statusCodes.IN_PROGRESS) return;
        if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
          show('Google Play Services недоступні.', 'error');
          return;
        }
      }
      show('Помилка входу через Google. Спробуйте ще раз.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [setUser, show]);

  return { signIn, isLoading };
}

function isGoogleSignInError(error: unknown): error is { code: string } {
  return typeof error === 'object' && error !== null && 'code' in error;
}
