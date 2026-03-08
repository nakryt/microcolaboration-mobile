import { useQuery } from '@tanstack/react-query';
import { collaborationsApi } from '@/shared/api/collaborations';
import { queryKeys } from '@/shared/api/queryKeys';

import { SAFE_ID_REGEX } from '@/shared/lib/validation';

export function useCollaborationDetail(id: string) {
  const isValidId = SAFE_ID_REGEX.test(id);

  return useQuery({
    queryKey: queryKeys.collaborations.detail(id),
    queryFn: () => collaborationsApi.getById(id),
    enabled: isValidId,
  });
}
