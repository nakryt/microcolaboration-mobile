import { useMutation } from '@tanstack/react-query';
import { discoverService } from '../services/discover.service';
import type { SwipePayload } from '../types/discover.types';

export function useSwipe() {
  return useMutation({
    mutationFn: (payload: SwipePayload) => discoverService.swipe(payload),
  });
}
