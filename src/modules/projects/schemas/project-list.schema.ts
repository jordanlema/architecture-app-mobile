import { z } from 'zod';

export const projectStatusSchema = z.enum(['in_progress', 'completed', 'archived']);

export const projectListItemSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  location: z.string(),
  status: projectStatusSchema,
});

export const projectListSchema = z.array(projectListItemSchema);

export const projectListResponseSchema = z.object({ data: projectListSchema });
