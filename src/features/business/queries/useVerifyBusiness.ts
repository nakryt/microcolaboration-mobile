import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { onboardingService } from '@/features/onboarding/services/onboarding.service';
import { queryKeys } from '@/shared/api/queryKeys';
import { useMyBusiness } from './useMyBusiness';

interface SearchPlacesParams {
  query: string;
  enabled: boolean;
}

export function useSearchPlaces({ query, enabled }: SearchPlacesParams) {
  const { data: business } = useMyBusiness();

  // CR-B03: use business location instead of hardcoded Kyiv coordinates
  const lat = business?.latitude ?? 0;
  const lng = business?.longitude ?? 0;
  const hasLocation = business?.latitude != null && business?.longitude != null;

  return useQuery({
    // CR-B11: use shared query key factory
    queryKey: queryKeys.business.placesSearch(query),
    queryFn: () => onboardingService.searchGooglePlaces(query, lat, lng),
    enabled: enabled && query.length >= 2 && query.length <= 200 && hasLocation,
    staleTime: 30_000,
    gcTime: 60_000,
  });
}

export function useVerifyBusiness() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (placeId: string) => onboardingService.verifyBusiness(placeId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.business.myProfile() });
    },
  });
}
