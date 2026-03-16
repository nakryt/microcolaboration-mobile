import { apiCall } from '@/shared/api/client';
import type { AuthUser, UserProfileResponse } from '@/shared/types/auth';

/** Shape of the NestJS API envelope for auth endpoints. */
export interface NestAuthData extends AuthUser {
  accessToken: string;
  refreshToken: string;
}

export interface NestAuthEnvelope {
  success: boolean;
  errorCode: number;
  errorMessage: string | null;
  data: NestAuthData;
}

export const authService = {
  login: (payload: { email: string; password: string }) =>
    apiCall<NestAuthEnvelope>('/auth/login', { method: 'POST', body: payload, skipAuth: true }),

  register: (payload: { email: string; password: string; name?: string }) =>
    apiCall<{ emailSent: boolean; email: string }>('/auth/register', { method: 'POST', body: payload, skipAuth: true }),

  resendVerification: (email: string) =>
    apiCall('/auth/resend-verification', { method: 'POST', body: { email }, skipAuth: true }),

  verifyEmailToken: (token: string) =>
    apiCall<NestAuthEnvelope>('/auth/verify-email', { method: 'POST', body: { token }, skipAuth: true }),

  googleAuth: (idToken: string) =>
    apiCall<NestAuthEnvelope>('/auth/google', { method: 'POST', body: { idToken }, skipAuth: true }),

  serverLogout: (refreshToken: string) =>
    apiCall('/auth/logout', { method: 'POST', body: { refreshToken } }),

  getProfile: () =>
    apiCall<UserProfileResponse>('/users/me'),
};
