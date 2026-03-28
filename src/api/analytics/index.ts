import { apiCall, apiCallUnwrap, type ApiResult } from '@/shared/api/client';

export interface NetworkAnalytics {
  overview: {
    totalCollaborations: number;
    activeCollaborations: number;
    totalVouchersIssued: number;
    totalVouchersRedeemed: number;
    totalRevenueCents: number;
    avgRoiPercent: number;
  };
  byBranch: Array<{
    businessId: string;
    businessName: string;
    collaborations: number;
    vouchersIssued: number;
    revenueCents: number;
    roiPercent: number;
  }>;
  byMember: Array<{
    memberId: string;
    memberName: string;
    collaborationsCreated: number;
    vouchersIssued: number;
  }>;
}

export interface DailyDataPoint {
  date: string;
  incoming: number;
  outgoing: number;
  conversions: number;
  revenue: number;
}

export interface TopPartner {
  businessId: string;
  businessName: string;
  sentToYou: number;
  youSent: number;
  conversionRate: number;
}

export interface DashboardStats {
  totalCollaborations: number;
  activeCollaborations: number;
  totalPartners: number;
  incomingReferrals: number;
  outgoingReferrals: number;
  conversions: number;
  conversionRate: number;
  estimatedRevenue: number;
  dailyStats: DailyDataPoint[];
  topPartners: TopPartner[];
}

export interface DashboardSummary {
  activeCollaborations: Array<{
    id: string;
    title: string | null;
    type: string | null;
    status: string;
    partner: { id: string; name: string; logo: string | null } | null;
    totalScansA: number;
    totalScansB: number;
  }>;
  recentMatches: Array<{
    id: string;
    partnerId: string;
    matchScore: number | null;
    createdAt: string;
    partner: { id: string; name: string; logo: string | null; city: string } | null;
  }>;
  stats: {
    activeCollaborationsCount: number;
    newMatchesThisWeek: number;
  };
}

export async function getAnalytics(
  params: { days?: string | number },
  token: string,
): Promise<ApiResult<DashboardStats>> {
  return apiCall<DashboardStats>('/analytics', {
    token,
    query: params as Record<string, string | number>,
  });
}

export async function getDashboardSummary(token: string): Promise<ApiResult<DashboardSummary>> {
  return apiCall<DashboardSummary>('/analytics/dashboard-summary', { token });
}

export async function triggerAnalyticsAggregate(apiKey: string): Promise<ApiResult<unknown>> {
  return apiCall<unknown>('/analytics/aggregate', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
  });
}

export async function getNetworkAnalytics(
  orgId: string,
  from?: string,
  to?: string,
): Promise<NetworkAnalytics> {
  return apiCallUnwrap<NetworkAnalytics>(`/organizations/${encodeURIComponent(orgId)}/analytics`, {
    query: { from, to },
  });
}
