import { useQuery } from '@tanstack/react-query';
import { getNetworkAnalytics } from '@/api/analytics';
import type { NetworkAnalytics } from '@/api/analytics';
import { useAuthStore } from '@/stores/useAuthStore';

export { type NetworkAnalytics };

export const networkAnalyticsKeys = {
  all: ['network-analytics'] as const,
  detail: (orgId: string, from?: string, to?: string) =>
    [...networkAnalyticsKeys.all, orgId, from, to] as const,
};

export function useNetworkAnalytics(from?: string, to?: string) {
  const businessId = useAuthStore((s) => s.user?.businessId ?? null);

  return useQuery({
    queryKey: networkAnalyticsKeys.detail(businessId ?? '', from, to),
    queryFn: () => getNetworkAnalytics(businessId!, from, to),
    enabled: businessId !== null,
    staleTime: 5 * 60_000,
  });
}
