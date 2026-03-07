import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { matchesService } from '../services/matches.service';
import type { CollabTemplate } from '../types/match.types';

export function useCollabTemplates() {
  return useQuery<CollabTemplate[]>({
    queryKey: queryKeys.matches.collabTemplates(),
    queryFn: matchesService.getCollabTemplates,
    staleTime: 5 * 60_000,
  });
}
