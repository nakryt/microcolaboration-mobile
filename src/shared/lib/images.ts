// List of allowed CDN domains for partner logos
const ALLOWED_IMAGE_HOSTS = [
  'cdn.microcollab.com',
  'storage.googleapis.com',
  'lh3.googleusercontent.com',
];

export function isSafeImageUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ALLOWED_IMAGE_HOSTS.includes(parsed.hostname);
  } catch {
    return false;
  }
}
