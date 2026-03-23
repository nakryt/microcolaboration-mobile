export type SwipeDirection = 'LEFT' | 'RIGHT' | 'SUPER';

export interface DiscoverCandidate {
  id: string;
  name: string;
  logo: string | null;
  category: string;
  city: string;
  distanceKm: number | null;
  matchScore: number;
  matchReasons: string[] | null;
  collabTypes: string[] | null;
}

export interface SwipeResult {
  matched: boolean;
  matchId?: string;
  partnerName?: string;
  partnerLogo?: string | null;
  myLogo?: string | null;
  swipesRemaining?: number;
}

export interface SwipePayload {
  targetBusinessId: string;
  direction: SwipeDirection;
}
