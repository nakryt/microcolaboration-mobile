import { useMutation, useQueryClient } from '@tanstack/react-query';
import { vouchersApi, type RedeemVoucherPayload } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';
import { SAFE_CODE_REGEX } from '@/shared/lib/validation';

export function useRedeemVoucher() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ code, payload }: { code: string; payload?: RedeemVoucherPayload }) => {
      if (!SAFE_CODE_REGEX.test(code)) {
        throw new Error('Invalid voucher code');
      }
      return vouchersApi.redeemVoucher(code, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.vouchers.all() });
    },
  });
}
