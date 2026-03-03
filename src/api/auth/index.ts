import { apiCall, type ApiResult } from '../_core';
import { setToken, clearTokens } from '../_token';

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
}

export interface RegisterResponse {
  success: boolean;
  emailSent?: boolean;
  email?: string;
  [key: string]: unknown;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  [key: string]: unknown;
}

export interface RefreshResponse {
  accessToken: string;
  [key: string]: unknown;
}

export interface VerifyEmailResponse {
  success: boolean;
  user?: unknown;
  errorCode?: string;
  [key: string]: unknown;
}

export async function registerUser(data: RegisterInput): Promise<ApiResult<RegisterResponse>> {
  return apiCall<RegisterResponse>('/auth/register', { method: 'POST', body: data });
}

export async function loginUser(data: LoginInput): Promise<ApiResult<LoginResponse>> {
  const result = await apiCall<LoginResponse>('/auth/login', { method: 'POST', body: data });
  if (result.ok) {
    setToken(result.data.accessToken, result.data.refreshToken);
  }
  return result;
}

export async function logoutUser(): Promise<void> {
  clearTokens();
}

export async function refreshAuthToken(refreshToken: string): Promise<ApiResult<RefreshResponse>> {
  const result = await apiCall<RefreshResponse>('/auth/refresh', {
    method: 'POST',
    body: { refreshToken },
  });
  if (result.ok) {
    setToken(result.data.accessToken);
  }
  return result;
}

export async function verifyEmail(data: {
  token: string;
}): Promise<ApiResult<VerifyEmailResponse>> {
  return apiCall<VerifyEmailResponse>('/auth/verify-email', { method: 'POST', body: data });
}

export async function resendVerificationEmail(data: {
  email: string;
}): Promise<ApiResult<void>> {
  return apiCall<void>('/auth/resend-verification', { method: 'POST', body: data });
}
