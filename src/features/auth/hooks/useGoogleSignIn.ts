import { useCallback, useRef, useState } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useToastStore } from '@/stores/useToastStore';
import { setToken } from '@/shared/api/token';
import { apiCall } from '@/shared/api/client';
import { authService } from '../services/auth.service';
import type { UserProfileResponse } from '@/shared/types/auth';

// webClientId — OAuth 2.0 Web client ID from Google Cloud Console.
const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';

export function useGoogleSignIn() {
  const [isLoading, setIsLoading] = useState(false);
  const { setUser } = useAuthStore();
  const show = useToastStore((s) => s.show);
  const configured = useRef(false);

  const signIn = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      // Lazy import — native module is only resolved when actually called,
      // so a missing native build won't crash the app on startup.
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

      const profileResult = await apiCall<UserProfileResponse>('/users/me');
      if (profileResult.ok) {
        setUser({
          id: profileResult.data.id,
          email: profileResult.data.email,
          name: profileResult.data.name,
          businessId: profileResult.data.businessId,
          hasCompletedOnboarding: profileResult.data.hasCompletedOnboarding,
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
