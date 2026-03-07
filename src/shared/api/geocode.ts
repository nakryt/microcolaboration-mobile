import { apiCallUnwrap } from './client';

export interface PlaceSuggestion {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export interface PlaceDetails {
  placeId: string;
  name: string;
  formattedAddress: string;
  city: string | null;
  latitude: number;
  longitude: number;
}

export const geocodeApi = {
  search: (query: string): Promise<PlaceSuggestion[]> =>
    apiCallUnwrap<PlaceSuggestion[]>('/geocode/search', { query: { q: query } }),

  getDetails: (placeId: string): Promise<PlaceDetails> =>
    apiCallUnwrap<PlaceDetails>(`/geocode/place/${placeId}`),
};
