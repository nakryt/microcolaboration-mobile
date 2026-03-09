import { apiCallUnwrap, type QueryParams } from './client';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DailyDataPoint {
  date: string;        // "2026-03-01"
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
  conversionRate: number; // percentage e.g. 12.5
}

export interface DashboardStats {
  totalCollaborations: number;
  activeCollaborations: number;
  totalPartners: number;
  incomingReferrals: number;
  outgoingReferrals: number;
  conversions: number;
  conversionRate: number;     // percentage
  estimatedRevenue: number;   // float
  dailyStats: DailyDataPoint[];
  topPartners: TopPartner[];
}

// ─── API module ───────────────────────────────────────────────────────────────

export const analyticsApi = {
  /** GET /analytics?days=N — JWT required */
  getDashboardStats: (days?: number): Promise<DashboardStats> =>
    apiCallUnwrap<DashboardStats>('/analytics', {
      query: { days } as QueryParams,
    }),
};
