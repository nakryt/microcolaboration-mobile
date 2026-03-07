export interface DashboardStats {
  activeCollaborations: number;
  partners: number;
  incomingReferrals: number;
  conversions: number;
}

export interface RecentMatch {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerLogo: string | null;
  score: number;
  matchedAt: string;
}

export interface ActiveCollaboration {
  id: string;
  partnerName: string;
  partnerLogo: string | null;
  type: string;
  status: 'active' | 'completed' | 'pending';
  startDate: string;
  endDate: string | null;
  discountPercent: number | null;
}

export interface DashboardSummary {
  stats: DashboardStats;
  recentMatches: RecentMatch[];
  activeCollaborations: ActiveCollaboration[];
}
