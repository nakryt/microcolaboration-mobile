import { useMutation, useQueryClient } from '@tanstack/react-query';
import { vouchersApi, type ClaimVoucherPayload } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';
import { CLAIM_TOKEN_REGEX } from '@/shared/lib/validation';

export function useClaimVoucher(claimToken: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ClaimVoucherPayload) => {
      if (!CLAIM_TOKEN_REGEX.test(claimToken)) {
        throw new Error('Invalid claim token');
      }
      return vouchersApi.claimVoucher(claimToken, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.vouchers.claimPreview(claimToken),
      });
    },
  });
}
