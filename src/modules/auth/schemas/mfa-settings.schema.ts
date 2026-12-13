import { z } from 'zod';

export const mfaStatusResponseSchema = z.object({ data: z.object({ enabled: z.boolean() }) });
export const mfaSetupResponseSchema = z.object({
  data: z.object({ secret: z.string().min(1), otpauthUri: z.string().min(1) }),
});

export const mfaCodeSchema = z.string().regex(/^\d{6}$/, 'Ingresa el código de 6 dígitos');
export const enableMfaSchema = z.object({ code: mfaCodeSchema });
export const disableMfaSchema = z.object({
  password: z.string().min(1, 'Ingresa tu contraseña'),
  code: mfaCodeSchema,
});

export type MfaSetup = z.infer<typeof mfaSetupResponseSchema>['data'];
export type EnableMfaInput = z.infer<typeof enableMfaSchema>;
export type DisableMfaInput = z.infer<typeof disableMfaSchema>;
