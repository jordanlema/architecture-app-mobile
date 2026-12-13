import { z } from 'zod';

export const rectificationReasonSchema = z
  .string()
  .trim()
  .min(2, 'Explica el motivo de la rectificación')
  .max(2000, 'El motivo no puede superar los 2000 caracteres');

export const rectificationFormSchema = z.object({ reason: rectificationReasonSchema });

export type RectificationFormValues = z.infer<typeof rectificationFormSchema>;
