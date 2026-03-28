import { z } from 'zod';
import { apiCall } from '@/shared/api/client';
import type { SubscriptionStatus } from './types';

const subscriptionStatusSchema = z.object({
  planTier: z.enum(['free', 'business', 'network']),
  status: z.enum(['trialing', 'active', 'past_due', 'canceled', 'unpaid', 'incomplete']),
  trialEndsAt: z.string().nullable(),
  currentPeriodEnd: z.string().nullable(),
  cancelAtPeriodEnd: z.boolean(),
  swipesRemaining: z.number().nullable(),
  swipesLimit: z.number().nullable(),
  canceledAt: z.string().nullable(),
  gracePeriodEnd: z.string().nullable(),
  lastPaymentFailedAt: z.string().nullable(),
  retryCount: z.number(),
  nextRetryAt: z.string().nullable(),
  paymentProvider: z.enum(['stripe', 'paddle']).optional(),
});

const FREE_TIER_DEFAULT: SubscriptionStatus = {
  planTier: 'free',
  status: 'active',
  trialEndsAt: null,
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
  swipesRemaining: null,
  swipesLimit: null,
  canceledAt: null,
  gracePeriodEnd: null,
  lastPaymentFailedAt: null,
  retryCount: 0,
  nextRetryAt: null,
};

export async function fetchSubscriptionStatus(): Promise<SubscriptionStatus> {
  const result = await apiCall<SubscriptionStatus>('/subscriptions/status');
  if (!result.ok) {
    // Graceful degradation — treat failed fetch as free tier to avoid blocking the user
    return FREE_TIER_DEFAULT;
  }

  const parsed = subscriptionStatusSchema.safeParse(result.data);
  if (!parsed.success) {
    return FREE_TIER_DEFAULT;
  }

  return parsed.data;
}
