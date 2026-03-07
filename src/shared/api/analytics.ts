import { apiCallUnwrap } from './client';

export interface BusinessStats {
  totalMatches: number;
  activeCollaborations: number;
  totalVouchersIssued: number;
  totalVouchersRedeemed: number;
  referralConversions: number;
  profileViews: number;
  period: 'week' | 'month' | 'quarter';
}

export interface ReferralStats {
  totalReferrals: number;
  conversions: number;
  conversionRate: number;
  topReferrers: Array<{ businessId: string; name: string; count: number }>;
}

export const analyticsApi = {
  getBusinessStats: (period: 'week' | 'month' | 'quarter' = 'month'): Promise<BusinessStats> =>
    apiCallUnwrap<BusinessStats>('/analytics/business', { query: { period } }),

  getReferralStats: (): Promise<ReferralStats> =>
    apiCallUnwrap<ReferralStats>('/analytics/referrals'),
};
