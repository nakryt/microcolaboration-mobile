import { apiCallUnwrap } from './client';
import type { Business, Category, AudienceType, ResourceType, UpdateBusinessPayload } from '@/shared/types/business';

export const businessApi = {
  getMyProfile: (): Promise<Business> =>
    apiCallUnwrap<Business>('/businesses/me'),

  updateProfile: (data: Partial<UpdateBusinessPayload>): Promise<Business> =>
    apiCallUnwrap<Business>('/businesses/me', { method: 'PATCH', body: data }),

  getCategories: (): Promise<Category[]> =>
    apiCallUnwrap<Category[]>('/categories'),

  getAudienceTypes: (): Promise<AudienceType[]> =>
    apiCallUnwrap<AudienceType[]>('/categories/audience-types'),

  getResourceTypes: (): Promise<ResourceType[]> =>
    apiCallUnwrap<ResourceType[]>('/categories/resource-types'),

  getById: (id: string): Promise<Business> =>
    apiCallUnwrap<Business>(`/businesses/${id}`),
};
