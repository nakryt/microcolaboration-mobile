import { useQuery } from '@tanstack/react-query';
import { matchesService } from '../services/matches.service';
import type { MatchDetail } from '../types/match.types';

export function useMatchDetail(businessId: string) {
  return useQuery<MatchDetail>({
    queryKey: ['matches', 'detail', businessId],
    queryFn: () => matchesService.getMatchDetail(businessId),
    staleTime: 60_000,
    enabled: !!businessId,
  });
}
