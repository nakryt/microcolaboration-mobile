import { useMutation } from '@tanstack/react-query';
import { useToastStore } from '@/stores/useToastStore';
import { authService } from '../services/auth.service';

export function useRegisterMutation() {
  const show = useToastStore((s) => s.show);

  return useMutation({
    mutationFn: (payload: { email: string; password: string; name?: string }) =>
      authService.register(payload),
    onError: () => {
      show('Помилка реєстрації. Перевірте підключення до мережі.', 'error');
    },
  });
}
