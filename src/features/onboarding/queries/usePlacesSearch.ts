import { useQuery } from '@tanstack/react-query';
import { onboardingService } from '../services/onboarding.service';

interface PlacesSearchParams {
  query: string;
  lat: number;
  lng: number;
}

export function usePlacesSearch({ query, lat, lng }: PlacesSearchParams) {
  return useQuery({
    queryKey: ['places-search', query, lat, lng],
    queryFn: () => onboardingService.searchGooglePlaces(query, lat, lng),
    enabled: query.length >= 2 && query.length <= 200,
    staleTime: 30_000,
    gcTime: 60_000,
  });
}
