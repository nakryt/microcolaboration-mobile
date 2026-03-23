export type SwipeDirection = 'LEFT' | 'RIGHT' | 'SUPER';

export interface DiscoverCandidateCategory {
  name: string;
  icon: string | null;
  color: string | null;
}

export interface DiscoverCandidate {
  id: string;
  name: string;
  logo: string | null;
  category: DiscoverCandidateCategory | null;
  city: string | null;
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
