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
  isLoading: boolean;
  showUpgradeModal: boolean;
  dismissUpgrade: () => void;
  openUpgrade: () => void;
}

export function usePlanGate(requiredPlan: 'business' | 'network'): UsePlanGateResult {
  const planTier = useSubscriptionStore((s) => s.planTier);
  const isLoaded = useSubscriptionStore((s) => s.isLoaded);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // While the subscription status is still loading, treat as having access to
  // prevent a flash of the upgrade gate screen before the real tier is known.
  const hasAccess = !isLoaded || PLAN_RANK[planTier] >= PLAN_RANK[requiredPlan];
  const isLoading = !isLoaded;

  const openUpgrade = () => setShowUpgradeModal(true);
  const dismissUpgrade = () => setShowUpgradeModal(false);

  return { hasAccess, isLoading, showUpgradeModal, dismissUpgrade, openUpgrade };
}
