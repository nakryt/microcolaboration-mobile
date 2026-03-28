import { useState } from 'react';
import { useSubscriptionStore } from '@/stores/useSubscriptionStore';
import type { PlanTier } from '@/api/subscriptions/types';

const PLAN_RANK: Record<PlanTier, number> = {
  free: 0,
  business: 1,
  network: 2,
};

export interface UsePlanGateResult {
  hasAccess: boolean;
  showUpgradeModal: boolean;
  dismissUpgrade: () => void;
  openUpgrade: () => void;
}

export function usePlanGate(requiredPlan: 'business' | 'network'): UsePlanGateResult {
  const planTier = useSubscriptionStore((s) => s.planTier);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const hasAccess = PLAN_RANK[planTier] >= PLAN_RANK[requiredPlan];

  const openUpgrade = () => setShowUpgradeModal(true);
  const dismissUpgrade = () => setShowUpgradeModal(false);

  return { hasAccess, showUpgradeModal, dismissUpgrade, openUpgrade };
}
