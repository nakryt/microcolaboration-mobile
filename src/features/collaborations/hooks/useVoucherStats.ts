import { useQuery } from '@tanstack/react-query';
import { vouchersApi } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export function useVoucherStats(collaborationId: string, enabled = true) {
  const isValidId = SAFE_ID_REGEX.test(collaborationId);

  return useQuery({
    queryKey: queryKeys.vouchers.stats(collaborationId),
    queryFn: () => vouchersApi.getStats(collaborationId),
    enabled: enabled && isValidId,
  });
}
