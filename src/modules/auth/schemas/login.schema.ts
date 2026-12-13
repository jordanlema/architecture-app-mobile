import { z } from 'zod';

export const loginFormSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Ingresa un correo válido')),
  password: z.string().min(1, 'Ingresa tu contraseña'),
});

export type LoginForm = z.input<typeof loginFormSchema>;
export type LoginPayload = z.output<typeof loginFormSchema>;

export const sessionResponseSchema = z.object({
  data: z.object({
    token: z.string().min(1),
    user: z.object({
      id: z.string().min(1),
      email: z.string(),
      fullName: z.string(),
      roles: z.array(z.string()),
    }),
  }),
});

export const loginResponseSchema = z.union([
  sessionResponseSchema,
  z.object({
    data: z.object({
      mfaRequired: z.literal(true),
      challengeToken: z.string().min(1),
    }),
  }),
]);

export type LoginResponse = z.infer<typeof loginResponseSchema>['data'];
export type AuthSessionResponse = z.infer<typeof sessionResponseSchema>['data'];
