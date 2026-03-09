import { useQuery } from '@tanstack/react-query';
import { vouchersApi } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';

const TOKEN_REGEX = /^[a-zA-Z0-9_.-]{8,256}$/;

export function useClaimPreview(claimToken: string) {
  const isValidToken = TOKEN_REGEX.test(claimToken);

  return useQuery({
    queryKey: queryKeys.vouchers.claimPreview(claimToken),
    queryFn: () => vouchersApi.getClaimPreview(claimToken),
    enabled: isValidToken,
    retry: false,
  });
}
