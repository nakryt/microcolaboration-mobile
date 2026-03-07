import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

const MAX_TOAST_LENGTH = 200;

interface ToastState {
  toasts: Toast[];
  timers: Record<string, ReturnType<typeof setTimeout>>;
  show: (message: string, type?: ToastType) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  timers: {},

  show: (message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const safeMessage = message.trim().slice(0, MAX_TOAST_LENGTH);
    const handle = setTimeout(() => get().dismiss(id), 3000);
    set((state) => ({
      toasts: [...state.toasts, { id, message: safeMessage, type }],
      timers: { ...state.timers, [id]: handle },
    }));
  },

  dismiss: (id) => {
    const handle = get().timers[id];
    if (handle !== undefined) clearTimeout(handle);
    set((state) => {
      const { [id]: _, ...remainingTimers } = state.timers;
      return {
        toasts: state.toasts.filter((t) => t.id !== id),
        timers: remainingTimers,
      };
    });
  },
}));

export function useToast() {
  const show = useToastStore((s) => s.show);
  const dismiss = useToastStore((s) => s.dismiss);
  return { show, dismiss };
}
