import { useQuery } from '@tanstack/react-query';
import { onboardingService } from '../services/onboarding.service';

export function useResourceTypes() {
  return useQuery({
    queryKey: ['resource-types'],
    queryFn: onboardingService.getResourceTypes,
    staleTime: 1000 * 60 * 60,
  });
}
