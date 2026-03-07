import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { dashboardService } from '../services/dashboard.service';
import type { DashboardSummary } from '../types/dashboard.types';

export function useDashboardSummary() {
  return useQuery<DashboardSummary>({
    queryKey: queryKeys.dashboard.summary(),
    queryFn: dashboardService.getDashboardSummary,
    staleTime: 60_000,
    gcTime: 120_000,
    refetchOnWindowFocus: true,
  });
}
