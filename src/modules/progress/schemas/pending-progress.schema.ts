import { z } from 'zod';

export const createProgressPayloadSchema = z.object({
  // Lo genera el teléfono: el servidor no duplica el avance si llega dos veces.
  id: z.string().min(1),
  budgetItemId: z.string().min(1),
  quantity: z.number(),
  recordedAt: z.string().min(1),
  notes: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
});

export const pendingProgressRowSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  item_label: z.string(),
  payload: z.string(),
  photo_uris: z.string(),
  status: z.enum(['pending', 'failed']),
  error_message: z.string().nullable(),
  created_at: z.number(),
  attempt_count: z.number().int().nonnegative(),
  next_attempt_at: z.number().nonnegative(),
});
