import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useSubscriptionStore } from '@/stores/useSubscriptionStore';
import { getToken } from '@/shared/api/token';
import { apiCall } from '@/shared/api/client';
import { initializeStorage } from '@/shared/lib/storage';
import type { UserProfileResponse } from '@/shared/types/auth';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { setUser, clearUser, setLoading } = useAuthStore();
  const fetchSubscriptionStatus = useSubscriptionStore((s) => s.fetchStatus);

  useEffect(() => {
    async function initAuth() {
      setLoading(true);
      try {
        // Initialize encrypted MMKV storage before any Zustand store access
        await initializeStorage();
        const token = await getToken();
        if (!token) {
          clearUser();
          return;
        }
        const result = await apiCall<UserProfileResponse>('/users/me');
        if (result.ok) {
          setUser({
            id: result.data.id,
            email: result.data.email,
            name: result.data.name,
            businessId: result.data.businessId,
            hasCompletedOnboarding: result.data.hasCompletedOnboarding,
          });
          // Fetch subscription status in the background — non-blocking, graceful on error
          void fetchSubscriptionStatus();
        } else {
          // Only clear user if we get a 401 (token actually invalid), not on network errors
          if (result.status === 401) {
            clearUser();
          }
          // For other errors (network, 500, etc), keep existing auth state — user stays logged in
          else {
            setLoading(false);
          }
        }
      } catch {
        // Storage init failure, network error, or any other exception —
        // always unblock the UI so the splash screen is dismissed
        clearUser();
      }
    }
    void initAuth();
  }, [setUser, clearUser, setLoading]);

  return <>{children}</>;
}
