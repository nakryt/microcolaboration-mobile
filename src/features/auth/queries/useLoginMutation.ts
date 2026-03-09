import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { useToastStore } from '@/stores/useToastStore';
import { setToken } from '@/shared/api/token';
import { authService } from '../services/auth.service';

export function useLoginMutation() {
  const { setUser } = useAuthStore();
  const queryClient = useQueryClient();
  const show = useToastStore((s) => s.show);

  return useMutation({
    mutationFn: (payload: { email: string; password: string }) => authService.login(payload),
    onSuccess: async (result) => {
      if (!result.ok) return;
      await setToken(result.data.accessToken, result.data.refreshToken);
      setUser(result.data.user);
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
    },
    onError: () => {
      show('Помилка входу. Перевірте підключення до мережі.', 'error');
    },
  });
}
