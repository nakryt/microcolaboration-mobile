import { useQuery } from '@tanstack/react-query';
import { onboardingService } from '../services/onboarding.service';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: onboardingService.getCategories,
    staleTime: 1000 * 60 * 60,
  });
}
