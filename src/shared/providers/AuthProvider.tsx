import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { getToken } from '@/shared/api/token';
import { apiCall } from '@/shared/api/client';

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
          clearUser();
        }
      } catch {
        clearUser();
      }
    }
    void initAuth();
  }, [setUser, clearUser, setLoading]);

  return <>{children}</>;
}
