import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { useToastStore } from '@/stores/useToastStore';
import { setToken } from '@/shared/api/token';
import { apiCall } from '@/shared/api/client';
import { authService } from '../services/auth.service';
import type { UserProfileResponse } from '@/shared/types/auth';

export function useLoginMutation() {
  const { setUser } = useAuthStore();
  const show = useToastStore((s) => s.show);

  return useMutation({
    mutationFn: (payload: { email: string; password: string }) => authService.login(payload),
    onSuccess: async (result) => {
      if (!result.ok) return;
      const { accessToken, refreshToken, id, email, name } = result.data.data;
      await setToken(accessToken, refreshToken);

      // Fetch profile to get businessId → determines hasCompletedOnboarding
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
        // Fallback: set basic info, AuthProvider will re-fetch on next launch
        setUser({ id, email, name: name ?? null, businessId: null, hasCompletedOnboarding: false });
      }
    },
    onError: () => {
      show('Помилка входу. Перевірте підключення до мережі.', 'error');
    },
  });
}
