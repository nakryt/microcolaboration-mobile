import { useQuery } from '@tanstack/react-query';
import { getNetworkAnalytics } from '@/api/analytics';
import type { NetworkAnalytics } from '@/api/analytics';
import { useOrgId } from './useOrgId';

export { type NetworkAnalytics };

export const networkAnalyticsKeys = {
  all: ['network-analytics'] as const,
  detail: (orgId: string, from?: string, to?: string) =>
    [...networkAnalyticsKeys.all, orgId, from, to] as const,
};

export function useNetworkAnalytics(from?: string, to?: string) {
  // CR-NT05: resolve the actual orgId from the org query, not businessId from auth store
  const orgId = useOrgId();

  return useQuery({
    queryKey: networkAnalyticsKeys.detail(orgId ?? '', from, to),
    queryFn: () => getNetworkAnalytics(orgId!, from, to),
    enabled: orgId !== null,
    staleTime: 5 * 60_000,
  });
}
