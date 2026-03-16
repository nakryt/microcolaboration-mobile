import { useMutation } from '@tanstack/react-query';
import { useSubscriptionStore } from '@/stores/useSubscriptionStore';
import { discoverService } from '../services/discover.service';
import type { SwipePayload } from '../types/discover.types';

export function useSwipe() {
  return useMutation({
    mutationFn: (payload: SwipePayload) => discoverService.swipe(payload),
    onSuccess: (data) => {
      if (typeof data.swipesRemaining === 'number') {
        useSubscriptionStore.getState().setSwipesRemaining(data.swipesRemaining);
      }
    },
  });
}
