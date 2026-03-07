import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { setToken } from '@/shared/api/token';
import { authService } from '../services/auth.service';

export function useRegisterMutation() {
  const { setUser } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { email: string; password: string; name?: string }) =>
      authService.register(payload),
    onSuccess: async (result) => {
      if (!result.ok) return;
      await setToken(result.data.accessToken, result.data.refreshToken);
      setUser(result.data.user);
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
    },
  });
}
