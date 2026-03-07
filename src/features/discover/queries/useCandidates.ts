import { useInfiniteQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { discoverService } from '../services/discover.service';

export function useCandidates() {
  return useInfiniteQuery({
    queryKey: queryKeys.discover.candidates(),
    queryFn: ({ pageParam }) => discoverService.getCandidates(pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
    staleTime: 0,
  });
}
