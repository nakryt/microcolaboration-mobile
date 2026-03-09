import { useQuery } from '@tanstack/react-query';
import { vouchersApi } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';
import { CLAIM_TOKEN_REGEX } from '@/shared/lib/validation';

export function useClaimPreview(claimToken: string) {
  const isValidToken = CLAIM_TOKEN_REGEX.test(claimToken);

  return useQuery({
    queryKey: queryKeys.vouchers.claimPreview(claimToken),
    queryFn: () => vouchersApi.getClaimPreview(claimToken),
    enabled: isValidToken,
    retry: false,
  });
}
