import { dehydrate, hydrate, defaultShouldDehydrateQuery } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import { mmkv } from '@/shared/lib/storage';

const CACHE_KEY = 'tanstack-query-cache';
const MAX_AGE_MS = 1000 * 60 * 60 * 24; // 24 hours
const CACHE_VERSION = '1';

interface CacheEnvelope {
  version: string;
  timestamp: number;
  data: ReturnType<typeof dehydrate>;
}

/**
 * Restore persisted query cache into the QueryClient on app startup.
 * Must be called after initializeStorage() has resolved (mmkv is ready).
 */
export function restoreQueryCache(client: QueryClient): void {
  const raw = mmkv.getString(CACHE_KEY);
  if (!raw) return;
  try {
    const envelope = JSON.parse(raw) as CacheEnvelope;
    if (envelope.version !== CACHE_VERSION) return;
    if (Date.now() - envelope.timestamp > MAX_AGE_MS) return;
    hydrate(client, envelope.data);
  } catch {
    // Corrupted cache — silently discard
    mmkv.remove(CACHE_KEY);
  }
}

/**
 * Serialize and save the current query cache to encrypted MMKV.
 * Auth-related queries are excluded for security.
 */
export function saveQueryCache(client: QueryClient): void {
  try {
    const data = dehydrate(client, {
      shouldDehydrateQuery: (query) => {
        if (!defaultShouldDehydrateQuery(query)) return false;
        // Never persist auth namespace — loaded fresh from SecureStore on startup
        const firstKey = query.queryKey[0];
        if (firstKey === 'auth' || firstKey === 'me' || firstKey === 'profile') return false;
        return true;
      },
    });
    const envelope: CacheEnvelope = {
      version: CACHE_VERSION,
      timestamp: Date.now(),
      data,
    };
    mmkv.set(CACHE_KEY, JSON.stringify(envelope));
  } catch {
    // Storage error — non-fatal, cache will be missing on next launch
  }
}

export { CACHE_VERSION };
