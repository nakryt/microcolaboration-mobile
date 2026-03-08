import { useQuery } from '@tanstack/react-query';
import { collaborationsApi } from '@/shared/api/collaborations';
import { queryKeys } from '@/shared/api/queryKeys';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export function useCollaborationDetail(id: string) {
  const isValidId = SAFE_ID_REGEX.test(id);

  return useQuery({
    queryKey: queryKeys.collaborations.detail(id),
    queryFn: () => collaborationsApi.getById(id),
    enabled: isValidId,
  });
}
