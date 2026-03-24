export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  businessId: string | null;
  hasCompletedOnboarding: boolean;
  avatarUrl?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface UserProfileResponse {
  id: string;
  email: string;
  name: string | null;
  businessId: string | null;
  hasCompletedOnboarding: boolean;
  emailVerified?: boolean;
  avatarUrl?: string | null;
}
