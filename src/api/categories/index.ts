import { apiCall, type ApiResult } from '../_core';

// ---- Types ----

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
}

export interface AudienceType {
  id: string;
  name: string;
  [key: string]: unknown;
}

export interface ResourceType {
  id: string;
  name: string;
  [key: string]: unknown;
}

export interface CollabTemplate {
  id: string;
  name: string;
  [key: string]: unknown;
}

// ---- API functions ----

export async function getCategories(token?: string): Promise<ApiResult<Category[]>> {
  return apiCall<Category[]>('/categories', { token });
}

export async function getAudienceTypes(token?: string): Promise<ApiResult<AudienceType[]>> {
  return apiCall<AudienceType[]>('/categories/audience-types', { token });
}

export async function getResourceTypes(token: string): Promise<ApiResult<ResourceType[]>> {
  return apiCall<ResourceType[]>('/categories/resource-types', { token });
}

export async function getCollabTemplates(): Promise<ApiResult<CollabTemplate[]>> {
  return apiCall<CollabTemplate[]>('/categories/collab-templates');
}

export async function createCategory(
  data: { name: string; icon?: string; color?: string },
  token: string,
): Promise<ApiResult<Category>> {
  return apiCall<Category>('/categories', { method: 'POST', token, body: data });
}
