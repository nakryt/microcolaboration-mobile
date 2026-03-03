import { apiCall, type ApiResult } from '../_core';

// ---- Types ----

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: string;
  avatarUrl: string | null;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileInput {
  name?: string;
  image?: string | null;
}

export interface UpdateProfileData {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  updatedAt: string;
}

export interface UpdatePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface NestJsResponse<T> {
  success: boolean;
  errorCode: number | null;
  errorMessage: string | null;
  data: T;
}

export class SettingsApiError extends Error {
  public readonly statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'SettingsApiError';
    this.statusCode = statusCode;
  }
}

// ---- API functions ----

export async function getMyProfile(token: string): Promise<ApiResult<UserProfile>> {
  return apiCall<UserProfile>('/users/me', { token });
}

export async function updateMyProfile(
  data: UpdateProfileInput,
  token: string,
): Promise<ApiResult<NestJsResponse<UpdateProfileData>>> {
  return apiCall<NestJsResponse<UpdateProfileData>>('/users/settings/profile', {
    method: 'PATCH',
    token,
    body: data,
  });
}

export async function updateMyPassword(
  data: UpdatePasswordInput,
  token: string,
): Promise<ApiResult<NestJsResponse<null>>> {
  return apiCall<NestJsResponse<null>>('/users/settings/password', {
    method: 'PATCH',
    token,
    body: data,
  });
}
