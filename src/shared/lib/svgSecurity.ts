/** Patterns that indicate dangerous SVG content */
export const DANGEROUS_SVG_PATTERNS = [
  /<script[\s>]/i,
  /<foreignObject[\s>]/i,
  /on\w+\s*=/i,
  /javascript\s*:/i,
  /data\s*:/i,
  /<iframe[\s>]/i,
  /<embed[\s>]/i,
  /<object[\s>]/i,
];

/** Validates that a URL is safe to share/display — must use https: scheme */
export function isSafeShareUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Validates that an SVG string is non-empty, starts with SVG markup, and has no dangerous content */
export function isSafeSvgString(svg: string | null | undefined): svg is string {
  if (!svg) return false;
  const trimmed = svg.trim();
  if (!trimmed.startsWith('<svg') && !trimmed.startsWith('<?xml')) return false;
  return !DANGEROUS_SVG_PATTERNS.some((pattern) => pattern.test(trimmed));
}
