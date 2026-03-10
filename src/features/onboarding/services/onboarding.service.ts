import { apiCall } from '@/shared/api/client';

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface AudienceType {
  id: string;
  nameEn: string;
  nameUk: string;
  icon: string | null;
}

export interface ResourceType {
  id: string;
  nameEn: string;
  nameUk: string;
  icon: string | null;
}

export interface ResourcePayload {
  resourceTypeId: string;
  title?: string;
  description?: string;
  quantity?: number;
  unit?: string;
}

export interface BusinessUpdatePayload {
  name?: string;
  description?: string;
  categoryId?: string;
  location?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  priceRange?: 'budget' | 'mid' | 'premium' | 'luxury';
  averageCheckCents?: number;
  audienceSize?: 'micro' | 'small' | 'medium' | 'large' | 'enterprise';
  instagramHandle?: string;
  instagramFollowers?: number;
  website?: string;
  phone?: string;
}

export interface GooglePlace {
  placeId: string;
  name: string;
  address: string;
}

async function getCategories(): Promise<Category[]> {
  const result = await apiCall<Category[]>('/categories');
  if (!result.ok) throw new Error(result.error);
  return result.data;
}

async function getAudienceTypes(): Promise<AudienceType[]> {
  const result = await apiCall<AudienceType[]>('/categories/audience-types');
  if (!result.ok) throw new Error(result.error);
  return result.data;
}

async function getResourceTypes(): Promise<ResourceType[]> {
  const result = await apiCall<ResourceType[]>('/categories/resource-types');
  if (!result.ok) throw new Error(result.error);
  return result.data;
}

async function updateBusiness(data: Partial<BusinessUpdatePayload>): Promise<void> {
  const result = await apiCall<void>('/businesses/me', {
    method: 'PATCH',
    body: data,
  });
  if (!result.ok) throw new Error(result.error);
}

async function saveAudiences(audienceTypeIds: string[]): Promise<void> {
  const result = await apiCall<void>('/businesses/me/audiences', {
    method: 'POST',
    body: { audienceTypeIds },
  });
  if (!result.ok) throw new Error(result.error);
}

async function saveResources(resources: ResourcePayload[]): Promise<void> {
  const result = await apiCall<void>('/businesses/me/resources', {
    method: 'POST',
    body: { resources },
  });
  if (!result.ok) throw new Error(result.error);
}

async function searchGooglePlaces(q: string, lat: number, lng: number): Promise<GooglePlace[]> {
  const result = await apiCall<GooglePlace[]>('/businesses/me/verify/search', {
    query: { q, lat, lng },
  });
  if (!result.ok) throw new Error(result.error);
  return result.data;
}

async function verifyBusiness(placeId: string): Promise<void> {
  const result = await apiCall<void>('/businesses/me/verify', {
    method: 'POST',
    body: { placeId },
  });
  if (!result.ok) throw new Error(result.error);
}

export const onboardingService = {
  getCategories,
  getAudienceTypes,
  getResourceTypes,
  updateBusiness,
  saveAudiences,
  saveResources,
  searchGooglePlaces,
  verifyBusiness,
};
