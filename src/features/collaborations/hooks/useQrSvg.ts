import { useQuery } from '@tanstack/react-query';
import { collaborationsApi } from '@/shared/api/collaborations';
import { queryKeys } from '@/shared/api/queryKeys';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export function useQrSvg(collaborationId: string, businessId: string, enabled = true) {
  const isValidCollabId = SAFE_ID_REGEX.test(collaborationId);
  const isValidBusinessId = SAFE_ID_REGEX.test(businessId);

  return useQuery({
    queryKey: queryKeys.collaborations.qrSvg(collaborationId, businessId),
    queryFn: () => collaborationsApi.getQrSvg(collaborationId, businessId),
    enabled: enabled && isValidCollabId && isValidBusinessId,
  });
}
