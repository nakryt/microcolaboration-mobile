export type PlanTier = 'free' | 'business' | 'network';

export interface SubscriptionStatus {
  planTier: PlanTier;
  status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid' | 'incomplete';
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  swipesRemaining: number | null;
  swipesLimit: number | null;
  canceledAt: string | null;
  gracePeriodEnd: string | null;
  lastPaymentFailedAt: string | null;
  retryCount: number;
  nextRetryAt: string | null;
  paymentProvider?: 'stripe' | 'paddle';
}
