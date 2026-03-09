import { useMutation } from '@tanstack/react-query';
import { vouchersApi, type ClaimVoucherPayload } from '@/shared/api/vouchers';

export function useClaimVoucher(claimToken: string) {
  return useMutation({
    mutationFn: (payload: ClaimVoucherPayload) => vouchersApi.claimVoucher(claimToken, payload),
  });
}
