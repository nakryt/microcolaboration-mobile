import { z } from 'zod';

export const Step1Schema = z.object({
  name: z
    .string()
    .min(1, "Назва обовʼязкова")
    .max(200, 'Максимум 200 символів'),
  description: z.string().max(2000, 'Максимум 2000 символів').optional(),
  categoryId: z.string().optional(),
});

export const Step2Schema = z.object({
  location: z.string().min(1, "Адреса обовʼязкова").max(300, 'Максимум 300 символів'),
  city: z.string().min(1, "Місто обовʼязкове").max(100, 'Максимум 100 символів'),
  country: z.string().max(100, 'Максимум 100 символів').optional(),
  latitude: z.number().min(-90, 'Невалідна широта').max(90, 'Невалідна широта'),
  longitude: z.number().min(-180, 'Невалідний меридіан').max(180, 'Невалідний меридіан'),
});

export const Step3Schema = z.object({
  priceRange: z.enum(['budget', 'mid', 'premium', 'luxury']).optional(),
  averageCheckCents: z.number().min(0).max(10_000_000).optional(),
  audienceSize: z.enum(['1-10', '10-50', '50-100', '100-500', '500-1000', '1000+']).optional(),
});

const instagramRegex = /^@?[a-zA-Z0-9_.]{1,30}$/;

export const Step4Schema = z.object({
  instagramHandle: z
    .string()
    .refine((v) => v === '' || instagramRegex.test(v), {
      message: 'Невалідний Instagram handle',
    })
    .optional(),
  instagramFollowers: z.number().min(0).optional(),
  website: z
    .string()
    .refine((v) => v === '' || z.url().safeParse(v).success, {
      message: 'Невалідний URL',
    })
    .optional(),
  phone: z
    .string()
    .regex(/^\+?[0-9\s\-().]{7,20}$/, 'Невалідний номер телефону')
    .or(z.literal(''))
    .optional(),
});

export const Step5Schema = z.object({
  audienceTypeIds: z
    .array(z.string())
    .min(1, 'Оберіть хоча б один тип аудиторії'),
});

export const ResourceInputSchema = z.object({
  resourceTypeId: z.string().min(1),
  title: z.string().max(200).optional(),
  description: z.string().max(1000).optional(),
  quantity: z.number().min(0).max(1_000_000).optional(),
  unit: z.string().max(50).optional(),
});

export const Step6Schema = z.object({
  resourceTypeIds: z
    .array(z.string())
    .min(1, 'Оберіть хоча б один ресурс')
    .max(50),
  resources: z.array(ResourceInputSchema).max(50),
});

export const Step7Schema = z.object({
  placeId: z.string().optional(),
});

export type Step1Data = z.infer<typeof Step1Schema>;
export type Step2Data = z.infer<typeof Step2Schema>;
export type Step3Data = z.infer<typeof Step3Schema>;
export type Step4Data = z.infer<typeof Step4Schema>;
export type Step5Data = z.infer<typeof Step5Schema>;
export type ResourceInput = z.infer<typeof ResourceInputSchema>;
export type Step6Data = z.infer<typeof Step6Schema>;
export type Step7Data = z.infer<typeof Step7Schema>;
