import { apiCallUnwrap } from '@/shared/api/client';
import type { BrandingSettings, UpdateBrandingInput } from './types';

export type { BrandingSettings, UpdateBrandingInput } from './types';

export async function getBrandingSettings(): Promise<BrandingSettings> {
  return apiCallUnwrap<BrandingSettings>('/branding');
}

export async function updateBrandingSettings(input: UpdateBrandingInput): Promise<BrandingSettings> {
  return apiCallUnwrap<BrandingSettings>('/branding', {
    method: 'PATCH',
    body: input,
  });
}
