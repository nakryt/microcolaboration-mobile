export interface BrandingSettings {
  logoUrl: string | null;
  thumbnailUrl: string | null;
  primaryColor: string | null;
  accentColor: string | null;
  customSubdomain: string | null;
  removePoweredBy: boolean;
  voucherBranding: boolean;
  emailBranding: boolean;
}

export interface UpdateBrandingInput {
  primaryColor?: string;
  accentColor?: string;
  customSubdomain?: string | null;
  removePoweredBy?: boolean;
  emailBranding?: boolean;
  voucherBranding?: boolean;
}
