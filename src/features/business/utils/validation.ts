import { z } from 'zod';

const instagramHandleRegex = /^@?[a-zA-Z0-9_.]{1,30}$/;
const phoneRegex = /^\+?[0-9\s\-().]{7,20}$/;

// Accept any translation function signature
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TFn = (key: any) => string;

export function createBusinessProfileSchema(t: TFn) {
  return z.object({
    name: z
      .string()
      .min(1, t('businessProfile.validation.nameRequired'))
      .max(200, t('businessProfile.validation.nameMax')),

    description: z
      .string()
      .max(2000, t('businessProfile.validation.descriptionMax'))
      .optional()
      .or(z.literal('')),

    categoryId: z.string().optional().or(z.literal('')),

    country: z.string().max(100).optional().or(z.literal('')),

    location: z.string().max(300).optional().or(z.literal('')),

    city: z.string().max(100).optional().or(z.literal('')),

    latitude: z.number().min(-90).max(90).optional(),

    longitude: z.number().min(-180).max(180).optional(),

    priceRange: z
      .enum(['budget', 'mid', 'premium', 'luxury'])
      .optional()
      .or(z.literal('')),

    audienceSize: z
      .enum(['1-10', '10-50', '50-100', '100-500', '500-1000', '1000+'])
      .optional()
      .or(z.literal('')),

    instagramHandle: z
      .string()
      .refine(
        (v) => v === '' || v === undefined || instagramHandleRegex.test(v),
        { message: t('businessProfile.validation.instagramInvalid') },
      )
      .optional()
      .or(z.literal('')),

    // CR-B21: removed `.or(z.nan())` — NaN is not a valid follower count.
    // The form's onChangeText handler already converts NaN to `undefined` before
    // calling onChange, so Zod will only ever see a valid integer or undefined here.
    instagramFollowers: z
      .number()
      .int()
      .min(0, t('businessProfile.validation.followersPositive'))
      .optional(),

    website: z
      .string()
      .refine(
        (v) => v === '' || v === undefined || z.url().safeParse(v).success,
        { message: t('businessProfile.validation.websiteInvalid') },
      )
      .optional()
      .or(z.literal('')),

    phone: z
      .string()
      .refine(
        (v) => v === '' || v === undefined || phoneRegex.test(v),
        { message: t('businessProfile.validation.phoneInvalid') },
      )
      .optional()
      .or(z.literal('')),
  });
}

export type BusinessProfileFormData = z.infer<ReturnType<typeof createBusinessProfileSchema>>;
