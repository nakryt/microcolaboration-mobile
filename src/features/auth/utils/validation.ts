import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().min(1, 'Email обовʼязковий').email('Невалідна адреса email'),
  password: z.string().min(1, 'Пароль обовʼязковий').min(8, 'Мінімум 8 символів'),
});

export const RegisterSchema = z
  .object({
    name: z.string().max(100).optional(),
    email: z.string().min(1, 'Email обовʼязковий').email('Невалідна адреса email'),
    password: z
      .string()
      .min(8, 'Мінімум 8 символів')
      .regex(/[A-Z]/, 'Потрібна велика літера')
      .regex(/[0-9]/, 'Потрібна цифра'),
    confirmPassword: z.string().min(1, 'Підтвердіть пароль'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Паролі не збігаються',
    path: ['confirmPassword'],
  });

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
