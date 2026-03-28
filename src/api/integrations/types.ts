export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  lastUsedAt: string | null;
  createdAt: string;
  expiresAt: string | null;
}

export interface CreateApiKeyResponse {
  id: string;
  key: string; // shown once
  prefix: string;
  name: string;
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  isActive: boolean;
  lastDeliveryAt: string | null;
  lastDeliveryStatus: number | null;
  createdAt: string;
}

export const WEBHOOK_EVENTS = [
  'collaboration.created',
  'collaboration.accepted',
  'collaboration.completed',
  'collaboration.cancelled',
  'voucher.issued',
  'voucher.claimed',
  'voucher.redeemed',
  'match.created',
  'member.joined',
  'member.removed',
] as const;

export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];
