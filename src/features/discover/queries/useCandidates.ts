import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { queryKeys } from '@/shared/api/queryKeys';
import { discoverService } from '../services/discover.service';

export function useCandidates() {
  const { i18n } = useTranslation();
  return useInfiniteQuery({
    queryKey: [...queryKeys.discover.candidates(), i18n.language],
    queryFn: ({ pageParam }) => discoverService.getCandidates(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
    staleTime: 0,
  });
}
