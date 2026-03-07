/**
 * @deprecated Use `@/shared/api/token` instead.
 * This file is kept for backward compatibility only.
 * Token storage has been migrated to expo-secure-store (async).
 *
 * NOTE: The old synchronous `setToken` / `clearTokens` signatures have been updated
 * to return Promises. Callers must await them.
 */
export { getToken, setToken, getRefreshToken, clearTokens } from '@/shared/api/token';
