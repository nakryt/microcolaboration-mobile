// List of allowed CDN/storage domains for partner logos.
//
// P1-3: Added S3 hostname patterns to cover publicUrl values returned from
// the upload presign endpoint (src/shared/api/upload.ts).  The S3 validator
// in upload.ts accepts four hostname forms — we mirror those patterns here so
// that a successfully-uploaded logo can actually be rendered.
//
// Plain *.amazonaws.com is intentionally NOT listed here; we only permit the
// specific S3-path and virtual-hosted forms to keep the allowlist tight.
const ALLOWED_IMAGE_HOSTS = [
  'cdn.microcollab.com',
  'storage.googleapis.com',
  'lh3.googleusercontent.com',
];

// S3 hostname regex patterns that correspond to valid presigned-URL public domains.
// These mirror the patterns in validateS3Url() in src/shared/api/upload.ts.
const ALLOWED_S3_HOST_PATTERNS: RegExp[] = [
  // Virtual-hosted + regional: <bucket>.s3.<region>.amazonaws.com
  /^[a-z0-9][a-z0-9.\-]{1,61}[a-z0-9]\.s3\.[a-z0-9-]+\.amazonaws\.com$/,
  // Regional path-style: s3.<region>.amazonaws.com
  /^s3\.[a-z0-9-]+\.amazonaws\.com$/,
  // Legacy virtual-hosted: <bucket>.s3.amazonaws.com
  /^[a-z0-9][a-z0-9.\-]{1,61}[a-z0-9]\.s3\.amazonaws\.com$/,
  // Backblaze B2 public buckets: f00N.backblazeb2.com (cluster 0-9)
  /^f\d{3}\.backblazeb2\.com$/,
];

export function isSafeImageUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    const hostname = parsed.hostname.toLowerCase();
    if (ALLOWED_IMAGE_HOSTS.includes(hostname)) return true;
    // Check S3 patterns (global path-style plus regex patterns)
    if (hostname === 's3.amazonaws.com') return true;
    return ALLOWED_S3_HOST_PATTERNS.some((re) => re.test(hostname));
  } catch {
    return false;
  }
}
