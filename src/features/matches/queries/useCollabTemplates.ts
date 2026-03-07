import { useQuery } from '@tanstack/react-query';
import { matchesService } from '../services/matches.service';
import type { CollabTemplate } from '../types/match.types';

export function useCollabTemplates() {
  return useQuery<CollabTemplate[]>({
    queryKey: ['collab-templates'],
    queryFn: matchesService.getCollabTemplates,
    staleTime: 5 * 60_000,
  });
}
