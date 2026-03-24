import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/shared/lib/storage';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

interface PushPromptState {
  status: 'accepted' | 'declined' | 'not_asked';
  declinedAt: string | null; // ISO date string
}

interface PushPromptActions {
  accept: () => void;
  decline: () => void;
  shouldShowPrompt: () => boolean;
}

type PushPromptStore = PushPromptState & PushPromptActions;

export const usePushPromptStore = create<PushPromptStore>()(
  persist(
    (set, get) => ({
      // State
      status: 'not_asked',
      declinedAt: null,

      // Actions
      accept: () =>
        set({
          status: 'accepted',
          declinedAt: null,
        }),

      decline: () =>
        set({
          status: 'declined',
          declinedAt: new Date().toISOString(),
        }),

      shouldShowPrompt: () => {
        const { status, declinedAt } = get();

        if (status === 'not_asked') return true;

        if (status === 'declined' && declinedAt !== null) {
          const declinedTime = new Date(declinedAt).getTime();
          const now = Date.now();
          return now - declinedTime >= SEVEN_DAYS_MS;
        }

        return false;
      },
    }),
    {
      name: 'push-prompt-store',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
