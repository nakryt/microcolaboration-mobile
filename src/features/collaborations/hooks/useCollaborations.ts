import { useQuery } from '@tanstack/react-query';
import { collaborationsApi, type CollaborationStatus } from '@/shared/api/collaborations';
import { queryKeys } from '@/shared/api/queryKeys';

export function useCollaborations(status?: CollaborationStatus) {
  return useQuery({
    queryKey: queryKeys.collaborations.list({ status }),
    queryFn: () => collaborationsApi.list({ status }),
  });
}
