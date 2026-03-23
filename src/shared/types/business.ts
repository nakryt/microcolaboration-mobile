export type PriceRange = 'budget' | 'mid' | 'premium' | 'luxury';
export type AudienceSize = '1-10' | '10-50' | '50-100' | '100-500' | '500-1000' | '1000+';
export type CollabType =
  | 'co_marketing'
  | 'joint_venture'
  | 'strategic_partnership'
  | 'content_collaboration'
  | 'event_partnership'
  | 'referral_program';

export interface Business {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  location: string | null;
  city: string | null;
  country?: string | null;
  latitude: number | null;
  longitude: number | null;
  priceRange: PriceRange | null;
  averageCheckCents: number | null;
  instagramHandle: string | null;
  instagramFollowers: number | null;
  website: string | null;
  phone: string | null;
  logo: string | null;
  audienceSize: AudienceSize | null;
  collabTypes: CollabType[];
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessBasicInfo {
  id: string;
  name: string;
  logo: string | null;
  city: string | null;
  categoryId: string | null;
}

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

export interface UpdateBusinessPayload {
  name?: string;
  description?: string;
  categoryId?: string;
  location?: string;
  city?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  priceRange?: string;
  averageCheckCents?: number;
  audienceSize?: string;
  instagramHandle?: string;
  instagramFollowers?: number;
  website?: string;
  phone?: string;
}
