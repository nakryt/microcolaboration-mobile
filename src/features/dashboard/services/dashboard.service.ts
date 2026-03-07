import { z } from 'zod';
import { apiCall } from '@/shared/api/client';
import type { DashboardSummary } from '../types/dashboard.types';

const RecentMatchSchema = z.object({
  id: z.string().max(64),
  partnerId: z.string(),
  partnerName: z.string().max(200),
  partnerLogo: z.string().url().nullable(),
  score: z.number().min(0).max(100),
  matchedAt: z.string(),
});

const ActiveCollaborationSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/),
  partnerName: z.string().max(200),
  partnerLogo: z.string().url().nullable(),
  type: z.string().max(100),
  status: z.enum(['active', 'completed', 'pending']),
  startDate: z.string(),
  endDate: z.string().nullable(),
  discountPercent: z.number().min(0).max(100).nullable(),
});

const DashboardSummarySchema = z.object({
  stats: z.object({
    activeCollaborations: z.number().int().min(0),
    partners: z.number().int().min(0),
    incomingReferrals: z.number().int().min(0),
    conversions: z.number().int().min(0),
  }),
  recentMatches: z.array(RecentMatchSchema),
  activeCollaborations: z.array(ActiveCollaborationSchema),
});

export const dashboardService = {
  getDashboardSummary: async (): Promise<DashboardSummary> => {
    const result = await apiCall<unknown>('/analytics/dashboard-summary');
    if (!result.ok) {
      throw new Error(result.error);
    }
    return DashboardSummarySchema.parse(result.data);
  },
};
