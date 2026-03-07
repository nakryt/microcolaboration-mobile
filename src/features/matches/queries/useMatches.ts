import { useQuery } from '@tanstack/react-query';
import { matchesService } from '../services/matches.service';
import type { Match } from '../types/match.types';

export function useMatches() {
  return useQuery<Match[]>({
    queryKey: ['matches'],
    queryFn: matchesService.getMatches,
    staleTime: 30_000,
  });
}
