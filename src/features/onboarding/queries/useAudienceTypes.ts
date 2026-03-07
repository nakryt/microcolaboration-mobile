import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { onboardingService } from '../services/onboarding.service';

export function useAudienceTypes() {
  return useQuery({
    queryKey: queryKeys.business.audienceTypes(),
    queryFn: onboardingService.getAudienceTypes,
    staleTime: 1000 * 60 * 60,
  });
}
