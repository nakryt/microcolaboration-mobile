import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { onboardingService } from '../services/onboarding.service';

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.onboarding.categories(),
    queryFn: onboardingService.getCategories,
    staleTime: 1000 * 60 * 60,
  });
}
