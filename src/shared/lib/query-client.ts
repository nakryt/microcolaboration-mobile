import { QueryClient } from '@tanstack/react-query';
import { ApiCallError } from '@/shared/api/client';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: (failureCount, error) => {
        // Don't retry on client errors — these won't resolve with retries
        if (error instanceof ApiCallError) {
          if (error.status === 401 || error.status === 403 || error.status === 404) return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
