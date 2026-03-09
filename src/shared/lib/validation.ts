/** Regex for validating QR codes and IDs — alphanumeric, hyphens, underscores, max 64 chars */
export const SAFE_CODE_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

/** Regex for validating voucher claim tokens — alphanumeric, hyphens, underscores, dots, 8–256 chars */
export const CLAIM_TOKEN_REGEX = /^[a-zA-Z0-9_.-]{8,256}$/;

/** Alias for SAFE_CODE_REGEX — used for entity IDs */
export const SAFE_ID_REGEX = SAFE_CODE_REGEX;

/** Validates a URL has http: or https: scheme only — blocks javascript:, data:, intent:, etc. */
export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Validates and sanitizes an Instagram handle — only allows [a-zA-Z0-9._] */
const SAFE_INSTAGRAM_HANDLE = /^@?[a-zA-Z0-9._]{1,30}$/;

export function sanitizeInstagramHandle(handle: string): string | null {
  const cleaned = handle.replace(/^@/, '');
  if (!SAFE_INSTAGRAM_HANDLE.test(cleaned)) return null;
  return cleaned;
}
