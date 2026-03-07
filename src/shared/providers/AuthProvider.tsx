import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { getToken } from '@/shared/api/token';
import { apiCall } from '@/shared/api/client';
import { initializeStorage } from '@/shared/lib/storage';

interface AuthProviderProps {
  children: ReactNode;
}

interface UserProfileResponse {
  id: string;
  email: string;
  name: string | null;
  businessId: string | null;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { setUser, clearUser, setLoading } = useAuthStore();

  useEffect(() => {
    async function initAuth() {
      setLoading(true);
      // Initialize encrypted MMKV storage before any Zustand store access
      await initializeStorage();
      try {
        const token = await getToken();
        if (!token) {
          clearUser();
          return;
        }
        const result = await apiCall<UserProfileResponse>('/users/profile');
        if (result.ok) {
          setUser({
            id: result.data.id,
            email: result.data.email,
            name: result.data.name,
            businessId: result.data.businessId,
            hasCompletedOnboarding: !!result.data.businessId,
          });
        } else {
          // Only clear user if we get a 401 (token actually invalid), not on network errors
          if (result.status === 401) {
            clearUser();
          }
          // For other errors (network, 500, etc), keep existing auth state — user stays logged in
        }
      } catch {
        // Network-level exception — do not log out, keep existing auth state
      }
    }
    void initAuth();
  }, [setUser, clearUser, setLoading]);

  return <>{children}</>;
}
