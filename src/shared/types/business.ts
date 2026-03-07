export type PriceRange = 'budget' | 'mid' | 'premium' | 'luxury';
export type AudienceSize = 'micro' | 'small' | 'medium' | 'large' | 'enterprise';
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
