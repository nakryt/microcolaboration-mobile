import { apiCall, type ApiResult } from '../_core';

// ---- Types ----

export type AudienceSize = '1-10' | '10-50' | '50-100' | '100-500' | '500-1000' | '1000+';

export type CollabType =
  | 'co_marketing'
  | 'joint_venture'
  | 'strategic_partnership'
  | 'content_collaboration'
  | 'event_partnership'
  | 'referral_program';

export interface BusinessData {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  website: string | null;
  logo: string | null;
  categoryId: string | null;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  priceRange: 'budget' | 'mid' | 'premium' | 'luxury' | null;
  averageCheckCents: number | null;
  searchRadiusMeters: number | null;
  instagramHandle: string | null;
  instagramFollowers: number | null;
  phone: string | null;
  audienceSize: AudienceSize | null;
  collabTypes: CollabType[] | null;
  isVerified: boolean;
  isActive: boolean;
  metadata: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBusinessInput {
  name: string;
  description?: string;
  website?: string;
  logo?: string;
  categoryId?: string;
  location?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  priceRange?: 'budget' | 'mid' | 'premium' | 'luxury';
  averageCheckCents?: number;
  searchRadiusMeters?: number;
  instagramHandle?: string;
  instagramFollowers?: number;
  phone?: string;
  audienceSize?: AudienceSize;
  collabTypes?: CollabType[];
}

export type UpdateBusinessInput = Partial<CreateBusinessInput>;

export class BusinessApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'BusinessApiError';
  }
}

// ---- Discover types ----

export interface DiscoverCategory {
  name: string;
  icon: string;
  color: string;
}

export interface DiscoverBusiness {
  id: string;
  name: string;
  description: string | null;
  city: string | null;
  logo: string | null;
  collabTypes: string[] | null;
  instagram: string | null;
  instagramFollowers: number | null;
  website: string | null;
  audienceTypes: string[];
  resources: string[];
  distanceKm: number | null;
  matchScore: number;
  matchReasons: string[];
  category: DiscoverCategory | null;
}

export interface DiscoverResult {
  myBusinessId: string;
  businesses: DiscoverBusiness[];
}

export interface DiscoverError {
  status: number;
  reason: 'no_token' | 'no_business' | 'auth_error' | 'server_error';
}

export type DiscoverResponse = DiscoverResult | DiscoverError;

export function isDiscoverError(r: DiscoverResponse): r is DiscoverError {
  return 'reason' in r;
}

// ---- API functions ----

export async function getMyBusiness(
  token: string,
  requestId?: string,
): Promise<ApiResult<BusinessData>> {
  return apiCall<BusinessData>('/businesses/me', {
    token,
    headers: requestId ? { 'X-Request-ID': requestId } : undefined,
  });
}

export async function createMyBusiness(
  data: CreateBusinessInput,
  token: string,
  requestId?: string,
): Promise<ApiResult<BusinessData>> {
  return apiCall<BusinessData>('/businesses/me/create', {
    method: 'POST',
    token,
    body: data,
    headers: requestId ? { 'X-Request-ID': requestId } : undefined,
  });
}

export async function updateMyBusiness(
  data: UpdateBusinessInput,
  token: string,
  requestId?: string,
): Promise<ApiResult<BusinessData>> {
  return apiCall<BusinessData>('/businesses/me', {
    method: 'PATCH',
    token,
    body: data,
    headers: requestId ? { 'X-Request-ID': requestId } : undefined,
  });
}

export async function deactivateMyBusiness(
  token: string,
  requestId?: string,
): Promise<ApiResult<BusinessData>> {
  return apiCall<BusinessData>('/businesses/me', {
    method: 'PATCH',
    token,
    body: { isActive: false },
    headers: requestId ? { 'X-Request-ID': requestId } : undefined,
  });
}

export async function updateMyAudiences(
  data: { audienceTypeIds: string[] },
  token: string,
  requestId?: string,
): Promise<ApiResult<BusinessData>> {
  return apiCall<BusinessData>('/businesses/me/audiences', {
    method: 'POST',
    token,
    body: data,
    headers: requestId ? { 'X-Request-ID': requestId } : undefined,
  });
}

export async function updateMyResources(
  data: { resources: unknown[] },
  token: string,
  requestId?: string,
): Promise<ApiResult<BusinessData>> {
  return apiCall<BusinessData>('/businesses/me/resources', {
    method: 'POST',
    token,
    body: data,
    headers: requestId ? { 'X-Request-ID': requestId } : undefined,
  });
}

export async function verifyMyBusiness(
  data: { placeId: string },
  token: string,
): Promise<ApiResult<unknown>> {
  return apiCall<unknown>('/businesses/me/verify', { method: 'POST', token, body: data });
}

export async function searchBusinessVerification(
  query: { q: string; lat?: number; lng?: number },
  token: string,
): Promise<ApiResult<unknown>> {
  return apiCall<unknown>('/businesses/me/verify/search', {
    token,
    query: query as Record<string, string | number>,
  });
}

export async function discoverBusinesses(
  params: { limit?: number; offset?: number },
  token: string,
): Promise<ApiResult<DiscoverResult>> {
  return apiCall<DiscoverResult>('/businesses/discover', {
    token,
    query: params as Record<string, number>,
  });
}
