import { apiCallUnwrap } from './client';

export interface PresignedUrlResponse {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  expiresAt: string;
}

export interface UploadLogoPayload {
  fileName: string;
  contentType: string;
  size: number;
}

/**
 * Validates that a given URL is a legitimate AWS S3 HTTPS URL.
 * Prevents SSRF by rejecting any URL that does not meet the expected S3 pattern.
 *
 * P1-2: narrowed from `hostname.endsWith('.amazonaws.com')` (too broad) to explicit
 * S3-specific patterns only — plain *.amazonaws.com would allow non-S3 AWS services.
 */
function validateS3Url(url: string): void {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('Invalid upload URL: must be a valid S3 HTTPS URL');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Invalid upload URL: must be a valid S3 HTTPS URL');
  }

  const hostname = parsed.hostname.toLowerCase();

  // Allowed S3 hostname patterns:
  //   Virtual-hosted path-style: <bucket>.s3.<region>.amazonaws.com
  //   Regional path-style:       s3.<region>.amazonaws.com
  //   Global path-style:         s3.amazonaws.com
  //   Legacy virtual-hosted:     <bucket>.s3.amazonaws.com
  const isValidS3Host =
    /^[a-z0-9][a-z0-9.\-]{1,61}[a-z0-9]\.s3\.[a-z0-9-]+\.amazonaws\.com$/.test(hostname) ||
    /^s3\.[a-z0-9-]+\.amazonaws\.com$/.test(hostname) ||
    hostname === 's3.amazonaws.com' ||
    /^[a-z0-9][a-z0-9.\-]{1,61}[a-z0-9]\.s3\.amazonaws\.com$/.test(hostname);

  if (!isValidS3Host) {
    throw new Error('Invalid upload URL: must be a valid S3 HTTPS URL');
  }
}

export const uploadApi = {
  getPresignedUrl: (payload: UploadLogoPayload): Promise<PresignedUrlResponse> =>
    apiCallUnwrap<PresignedUrlResponse>('/upload/presign', { method: 'POST', body: payload }),

  uploadToS3: async (uploadUrl: string, file: Blob, contentType: string): Promise<void> => {
    validateS3Url(uploadUrl);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60_000);
    try {
      const res = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': contentType },
        body: file,
        signal: controller.signal,
      });
      if (!res.ok) throw new Error('File upload failed. Please try again.');
    } finally {
      clearTimeout(timeout);
    }
  },

  updateLogo: (publicUrl: string): Promise<void> =>
    apiCallUnwrap<void>('/businesses/me/logo', { method: 'PATCH', body: { logoUrl: publicUrl } }),
};
