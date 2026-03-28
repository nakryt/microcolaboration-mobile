import { apiCallUnwrap } from '@/shared/api/client';
import type { ApiKey, CreateApiKeyResponse, Webhook } from './types';

export type { ApiKey, CreateApiKeyResponse, Webhook, WebhookEvent } from './types';
export { WEBHOOK_EVENTS } from './types';

// ---------------------------------------------------------------------------
// API Keys
// ---------------------------------------------------------------------------

export async function listApiKeys(): Promise<ApiKey[]> {
  return apiCallUnwrap<ApiKey[]>('/integrations/api-keys');
}

export async function createApiKey(name: string): Promise<CreateApiKeyResponse> {
  return apiCallUnwrap<CreateApiKeyResponse>('/integrations/api-keys', {
    method: 'POST',
    body: { name },
  });
}

export async function revokeApiKey(id: string): Promise<void> {
  return apiCallUnwrap<void>(`/integrations/api-keys/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// ---------------------------------------------------------------------------
// Webhooks
// ---------------------------------------------------------------------------

export async function listWebhooks(): Promise<Webhook[]> {
  return apiCallUnwrap<Webhook[]>('/integrations/webhooks');
}

export async function createWebhook(url: string, events: string[]): Promise<Webhook> {
  return apiCallUnwrap<Webhook>('/integrations/webhooks', {
    method: 'POST',
    body: { url, events },
  });
}

export async function deleteWebhook(id: string): Promise<void> {
  return apiCallUnwrap<void>(`/integrations/webhooks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
