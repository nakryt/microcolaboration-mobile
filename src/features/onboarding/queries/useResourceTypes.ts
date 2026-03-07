import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { onboardingService } from '../services/onboarding.service';

export function useResourceTypes() {
  return useQuery({
    queryKey: queryKeys.onboarding.resourceTypes(),
    queryFn: onboardingService.getResourceTypes,
    staleTime: 1000 * 60 * 60,
  });
}
