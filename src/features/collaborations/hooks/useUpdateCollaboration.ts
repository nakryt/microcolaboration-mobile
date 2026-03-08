import { Alert } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { collaborationsApi, type UpdateCollaborationPayload } from '@/shared/api/collaborations';
import { queryKeys } from '@/shared/api/queryKeys';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export function useUpdateCollaboration(collaborationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCollaborationPayload) => {
      if (!SAFE_ID_REGEX.test(collaborationId)) {
        return Promise.reject(new Error('Invalid collaboration ID'));
      }
      return collaborationsApi.update(collaborationId, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.collaborations.all() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.vouchers.stats(collaborationId) });
    },
    onError: (error: Error) => {
      Alert.alert('Error', error.message);
    },
  });
}
