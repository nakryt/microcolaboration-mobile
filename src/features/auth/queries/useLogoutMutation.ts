import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { getRefreshToken } from '@/shared/api/token';
import { authService } from '../services/auth.service';

export function useLogoutMutation() {
  const { logout } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const refreshToken = await getRefreshToken();
      if (refreshToken) {
        // Best-effort server logout — ignore failures
        await authService.serverLogout(refreshToken).catch(() => undefined);
      }
    },
    onSuccess: async () => {
      await logout();
      queryClient.clear();
    },
  });
}
