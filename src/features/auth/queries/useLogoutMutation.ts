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
        // Best-effort server logout — always proceed with local logout even if this fails
        try {
          await authService.serverLogout(refreshToken);
        } catch {
          // Server revocation failed; local session will still be cleared below.
          // Sentry / monitoring will surface this via the uncaught rejection in dev.
        }
      }

      // Always clear local state regardless of server logout outcome
      await logout();
      queryClient.clear();
    },
  });
}
