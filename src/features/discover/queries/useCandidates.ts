import { useInfiniteQuery } from '@tanstack/react-query';
import { discoverService } from '../services/discover.service';

export function useCandidates() {
  return useInfiniteQuery({
    queryKey: ['discover', 'candidates'],
    queryFn: ({ pageParam }) => discoverService.getCandidates(pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
    staleTime: 0,
  });
}
