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
  country: string | null;
  location: string | null;
  distanceKm: number | null;
  matchScore: number;
  matchReasons: string[] | null;
  collabTypes: string[] | null;
  description: string | null;
  website: string | null;
  instagram: string | null;
  instagramFollowers: number | null;
  audienceTypes: string[];
  resources: string[];
  orgName: string | null;
  orgLocationCount: number | null;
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
  interested: boolean;
}
