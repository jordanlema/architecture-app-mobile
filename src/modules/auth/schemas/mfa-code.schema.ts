import { z } from 'zod';

export const mfaCodeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Ingresa el código de seis dígitos.'),
});

export type MfaCodeForm = z.input<typeof mfaCodeSchema>;
export type MfaCodePayload = z.output<typeof mfaCodeSchema>;
