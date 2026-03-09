import { apiCallUnwrap, type QueryParams } from './client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type AnalyticsPeriod = 30 | 90;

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

// ─── Allowed period values ───────────────────────────────────────────────────

const ALLOWED_PERIODS: ReadonlySet<number> = new Set([30, 90]);

// ─── API module ───────────────────────────────────────────────────────────────

export const analyticsApi = {
  /** GET /analytics?days=N — JWT required */
  getDashboardStats: (days: AnalyticsPeriod = 30): Promise<DashboardStats> => {
    if (!ALLOWED_PERIODS.has(days)) {
      return Promise.reject(new Error(`Invalid analytics period: ${days}`));
    }
    const query: QueryParams = { days };
    return apiCallUnwrap<DashboardStats>('/analytics', { query });
  },
};
