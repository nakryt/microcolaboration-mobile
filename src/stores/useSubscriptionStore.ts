import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/shared/lib/storage';
import { fetchSubscriptionStatus } from '@/api/subscriptions';
import type { PlanTier, SubscriptionStatus } from '@/api/subscriptions/types';

/** Upper bound for swipesRemaining to reject corrupted/malicious values */
const MAX_SWIPES_REMAINING = 10_000;

interface SubscriptionState {
  planTier: PlanTier;
  swipesRemaining: number | null;
  swipesLimit: number | null;
  /** Derived: true when planTier === 'free' */
  isFreePlan: boolean;
  /** True once the first fetchStatus() call has resolved */
  isLoaded: boolean;
  setStatus: (status: SubscriptionStatus) => void;
  setSwipesRemaining: (remaining: number) => void;
  fetchStatus: () => Promise<void>;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set) => ({
      planTier: 'free',
      swipesRemaining: null,
      swipesLimit: null,
      isFreePlan: true,
      isLoaded: false,

      setStatus: (status) =>
        set({
          planTier: status.planTier,
          swipesRemaining: status.swipesRemaining,
          swipesLimit: status.swipesLimit,
          isFreePlan: status.planTier === 'free',
          isLoaded: true,
        }),

      setSwipesRemaining: (remaining) => {
        // Bounds check: ignore negative or unreasonably large values
        if (remaining < 0 || remaining > MAX_SWIPES_REMAINING) return;
        set({ swipesRemaining: remaining });
      },

      fetchStatus: async () => {
        try {
          const status = await fetchSubscriptionStatus();
          set({
            planTier: status.planTier,
            swipesRemaining: status.swipesRemaining,
            swipesLimit: status.swipesLimit,
            isFreePlan: status.planTier === 'free',
            isLoaded: true,
          });
        } catch {
          // Network error — unblock UI, keep cached planTier from MMKV
          set({ isLoaded: true });
        }
      },
    }),
    {
      name: 'subscription-store',
      storage: createJSONStorage(() => mmkvStorage),
      // Only persist planTier as a hint — full status is always re-fetched on startup
      partialize: (state) => ({ planTier: state.planTier }),
    },
  ),
);
