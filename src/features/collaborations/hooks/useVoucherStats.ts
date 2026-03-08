import { useQuery } from '@tanstack/react-query';
import { vouchersApi } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';

import { SAFE_ID_REGEX } from '@/shared/lib/validation';

export function useVoucherStats(collaborationId: string, enabled = true) {
  const isValidId = SAFE_ID_REGEX.test(collaborationId);

  return useQuery({
    queryKey: queryKeys.vouchers.stats(collaborationId),
    queryFn: () => vouchersApi.getStats(collaborationId),
    enabled: enabled && isValidId,
  });
}
