import { useQuery } from '@tanstack/react-query';
import { businessApi } from '@/shared/api/business';
import { queryKeys } from '@/shared/api/queryKeys';

export function useMyBusiness() {
  return useQuery({
    queryKey: queryKeys.business.myProfile(),
    queryFn: businessApi.getMyProfile,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}
