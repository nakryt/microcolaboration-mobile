import { useMutation, useQueryClient } from '@tanstack/react-query';
import { businessApi } from '@/shared/api/business';
import { queryKeys } from '@/shared/api/queryKeys';
import type { UpdateBusinessPayload } from '@/shared/types/business';

// CR-B27 TODO: Consider adding an optimistic update so the UI reflects the
// new profile data immediately while the request is in flight, rolling back
// on error via `onError` → `queryClient.setQueryData`.
export function useUpdateBusiness() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<UpdateBusinessPayload>) => businessApi.updateProfile(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.business.myProfile() });
    },
  });
}
