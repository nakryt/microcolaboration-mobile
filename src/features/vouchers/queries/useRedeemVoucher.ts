import { useMutation, useQueryClient } from '@tanstack/react-query';
import { vouchersApi, type RedeemVoucherPayload } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';

export function useRedeemVoucher() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ code, payload }: { code: string; payload?: RedeemVoucherPayload }) =>
      vouchersApi.redeemVoucher(code, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.vouchers.all() });
    },
  });
}
