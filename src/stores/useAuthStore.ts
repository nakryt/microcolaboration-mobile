import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/shared/lib/storage';
import { clearTokens } from '@/shared/api/token';
import type { AuthUser } from '@/shared/types/auth';
import { notificationsApi } from '@/shared/api/notifications';
import { getDeviceId } from '@/shared/services/pushNotifications';
import { queryClient } from '@/shared/lib/query-client';

export type { AuthUser };

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  setLoading: (loading: boolean) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      setUser: (user) => set({ user, isAuthenticated: true, isLoading: false }),
      clearUser: () => set({ user: null, isAuthenticated: false, isLoading: false }),
      setLoading: (loading) => set({ isLoading: loading }),
      logout: async () => {
        try {
          const deviceId = await getDeviceId();
          await notificationsApi.unregisterDevice(deviceId);
        } catch {
          // Silent fail — token will expire server-side automatically.
        }
        await clearTokens();
        queryClient.clear();
        set({ user: null, isAuthenticated: false, isLoading: false });
      },
    }),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => mmkvStorage),
      // user is intentionally excluded — re-hydrated from /users/profile on each launch via AuthProvider.
      // Only isAuthenticated is persisted as a hint to skip the auth screen flash.
      partialize: (state) => ({ isAuthenticated: state.isAuthenticated }),
    },
  ),
);
