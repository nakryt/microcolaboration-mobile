import type { PlanTier } from '@/api/subscriptions/types';

export type { PlanTier };

export interface PlanLimits {
  collaborationsLimit: number | null; // null = unlimited
  teamMembersLimit: number;
  archiveRetentionYears: number;
  hasApiAccess: boolean;
  hasWebhooks: boolean;
  hasWhiteLabel: boolean;
  hasAdvancedAnalytics: boolean;
  hasExport: boolean;
  hasPrioritySupport: boolean;
  hasSla: boolean;
  hasPersonalManager: boolean;
  hasEarlyAccess: boolean;
}

export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  free: {
    collaborationsLimit: 3,
    teamMembersLimit: 1,
    archiveRetentionYears: 0,
    hasApiAccess: false,
    hasWebhooks: false,
    hasWhiteLabel: false,
    hasAdvancedAnalytics: false,
    hasExport: false,
    hasPrioritySupport: false,
    hasSla: false,
    hasPersonalManager: false,
    hasEarlyAccess: false,
  },
  business: {
    collaborationsLimit: null,
    teamMembersLimit: 1,
    archiveRetentionYears: 1,
    hasApiAccess: false,
    hasWebhooks: false,
    hasWhiteLabel: false,
    hasAdvancedAnalytics: false,
    hasExport: false,
    hasPrioritySupport: true,
    hasSla: false,
    hasPersonalManager: false,
    hasEarlyAccess: false,
  },
  network: {
    collaborationsLimit: null,
    teamMembersLimit: 5,
    archiveRetentionYears: 5,
    hasApiAccess: true,
    hasWebhooks: true,
    hasWhiteLabel: true,
    hasAdvancedAnalytics: true,
    hasExport: true,
    hasPrioritySupport: true,
    hasSla: true,
    hasPersonalManager: true,
    hasEarlyAccess: true,
  },
};

export const PLAN_PRICES: Record<PlanTier, number> = {
  free: 0,
  business: 12,
  network: 29,
};
