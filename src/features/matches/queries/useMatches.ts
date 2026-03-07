import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { matchesService } from '../services/matches.service';
import type { Match } from '../types/match.types';

export function useMatches() {
  return useQuery<Match[]>({
    queryKey: queryKeys.matches.list(),
    queryFn: matchesService.getMatches,
    staleTime: 30_000,
  });
}
