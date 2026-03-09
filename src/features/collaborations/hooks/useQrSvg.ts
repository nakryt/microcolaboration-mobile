import { useQuery } from '@tanstack/react-query';
import { collaborationsApi } from '@/shared/api/collaborations';
import { queryKeys } from '@/shared/api/queryKeys';

import { SAFE_ID_REGEX } from '@/shared/lib/validation';

export function useQrSvg(collaborationId: string, businessId: string, enabled = true) {
  const isValidCollabId = SAFE_ID_REGEX.test(collaborationId);
  const isValidBusinessId = SAFE_ID_REGEX.test(businessId);

  return useQuery({
    queryKey: queryKeys.collaborations.qrSvg(collaborationId, businessId),
    queryFn: () => collaborationsApi.getQrSvg(collaborationId, businessId),
    enabled: enabled && isValidCollabId && isValidBusinessId,
    retry: (failureCount, error) => {
      // Retry on 429 (rate limit) up to 3 times with back-off
      if (error instanceof Error && error.message.includes('429')) {
        return failureCount < 3;
      }
      return failureCount < 1;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10_000),
  });
}
