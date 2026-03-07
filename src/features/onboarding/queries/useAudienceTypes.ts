import { useQuery } from '@tanstack/react-query';
import { onboardingService } from '../services/onboarding.service';

export function useAudienceTypes() {
  return useQuery({
    queryKey: ['audience-types'],
    queryFn: onboardingService.getAudienceTypes,
    staleTime: 1000 * 60 * 60,
  });
}
