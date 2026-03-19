import { useMutation, useQueryClient } from '@tanstack/react-query';
import { qrApi } from '@/shared/api/qr';
import { SAFE_ID_REGEX } from '@/shared/lib/validation';
import { queryKeys } from '@/shared/api/queryKeys';

interface MarkConversionVariables {
  visitId: string;
  valueCents?: number;
}

export function useMarkConversion() {
  const queryClient = useQueryClient();

  return useMutation<{ message: string }, Error, MarkConversionVariables>({
    mutationFn: ({ visitId, valueCents }) => {
      if (!SAFE_ID_REGEX.test(visitId)) {
        return Promise.reject(new Error('Invalid visit ID'));
      }
      return qrApi.markConversion(visitId, valueCents !== undefined ? { valueCents } : undefined);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.vouchers.all() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all() });
    },
  });
}
