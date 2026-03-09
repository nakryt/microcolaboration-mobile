import { useQuery } from '@tanstack/react-query';
import { analyticsApi, type AnalyticsPeriod } from '@/shared/api/analytics';
import { queryKeys } from '@/shared/api/queryKeys';

export function useAnalytics(days: AnalyticsPeriod) {
  return useQuery({
    queryKey: queryKeys.analytics.dashboard(days),
    queryFn: () => analyticsApi.getDashboardStats(days),
    staleTime: 5 * 60_000,   // 5 minutes — analytics data doesn't change frequently
    gcTime: 10 * 60_000,     // 10 minutes cache retention
  });
}
