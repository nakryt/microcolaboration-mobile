import { apiCall } from '@/shared/api/client';
import type { AuthResponse, UserProfileResponse } from '@/shared/types/auth';

export const authService = {
  login: (payload: { email: string; password: string }) =>
    apiCall<AuthResponse>('/auth/login', { method: 'POST', body: payload, skipAuth: true }),

  register: (payload: { email: string; password: string; name?: string }) =>
    apiCall<AuthResponse>('/auth/register', { method: 'POST', body: payload, skipAuth: true }),

  resendVerification: (email: string) =>
    apiCall('/auth/resend-verification', { method: 'POST', body: { email }, skipAuth: true }),

  verifyEmailToken: (token: string) =>
    apiCall('/auth/verify-email', { method: 'POST', body: { token }, skipAuth: true }),

  googleAuth: (idToken: string) =>
    apiCall<AuthResponse>('/auth/google', { method: 'POST', body: { idToken }, skipAuth: true }),

  serverLogout: (refreshToken: string) =>
    apiCall('/auth/logout', { method: 'POST', body: { refreshToken } }),

  getProfile: () =>
    apiCall<UserProfileResponse>('/users/profile'),
};
