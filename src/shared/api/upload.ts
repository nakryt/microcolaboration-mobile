import { ENV } from '@/shared/config/env';
import { getToken } from '@/shared/api/token';

export interface UploadLogoResponse {
  publicUrl: string;
  thumbnailUrl: string;
}

export interface UploadAvatarResponse {
  publicUrl: string;
}

export const uploadApi = {
  /**
   * Upload a logo image to the server.
   * The server handles AVIF conversion and B2 upload.
   * Uses direct fetch (not apiCall) because FormData needs multipart encoding.
   */
  uploadLogo: async (uri: string, fileName: string, contentType: string): Promise<UploadLogoResponse> => {
    const token = await getToken();
    if (!token) throw new Error('Not authenticated');

    const formData = new FormData();
    // React Native FormData accepts { uri, name, type } objects
    formData.append('file', {
      uri,
      name: fileName,
      type: contentType,
    } as unknown as Blob);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60_000);

    try {
      const res = await fetch(`${ENV.API_URL}/upload/logo`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
        signal: controller.signal,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({ message: 'Upload failed' }));
        throw new Error(body.message ?? 'Upload failed');
      }

      return await res.json() as UploadLogoResponse;
    } finally {
      clearTimeout(timeout);
    }
  },

  /**
   * Upload a user avatar image to the server.
   * The server handles AVIF conversion and B2 upload.
   * Uses direct fetch (not apiCall) because FormData needs multipart encoding.
   */
  uploadAvatar: async (uri: string, fileName: string, contentType: string): Promise<UploadAvatarResponse> => {
    const token = await getToken();
    if (!token) throw new Error('Not authenticated');

    const formData = new FormData();
    formData.append('file', {
      uri,
      name: fileName,
      type: contentType,
    } as unknown as Blob);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60_000);

    try {
      const res = await fetch(`${ENV.API_URL}/upload/avatar`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
        signal: controller.signal,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({ message: 'Upload failed' }));
        throw new Error((body as { message?: string }).message ?? 'Upload failed');
      }

      return await res.json() as UploadAvatarResponse;
    } finally {
      clearTimeout(timeout);
    }
  },

  /**
   * Delete the current business logo.
   */
  deleteLogo: async (): Promise<void> => {
    const token = await getToken();
    if (!token) throw new Error('Not authenticated');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    try {
      const res = await fetch(`${ENV.API_URL}/upload/logo`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({ message: 'Delete failed' }));
        throw new Error(body.message ?? 'Delete failed');
      }
    } finally {
      clearTimeout(timeout);
    }
  },
};
