import { z } from 'zod';

import { pageMetadataSchema } from '@/lib/api/pagination';

const residentProjectSchema = z.object({ id: z.string().min(1), name: z.string() });

export const residentSchema = z.object({
  id: z.string().min(1),
  fullName: z.string(),
  email: z.string(),
  projects: z.array(residentProjectSchema),
  lastProgressAt: z.iso.datetime().nullable(),
});

export const residentContactSchema = z.object({
  id: z.string().min(1),
  fullName: z.string(),
  email: z.string(),
});

export const residentActivitySchema = z.object({
  id: z.string().min(1),
  project: residentProjectSchema,
  budgetItem: z.object({ id: z.string().min(1), description: z.string(), unit: z.string() }),
  quantity: z.number(),
  recordedAt: z.iso.datetime(),
  notes: z.string().nullable(),
});

export const residentListResponseSchema = z.object({ data: z.array(residentSchema) });
export const residentResponseSchema = z.object({ data: residentSchema });

export const availableResidentListResponseSchema = z.object({ data: z.array(residentContactSchema) });

export const residentCreatedResponseSchema = z.object({ data: residentSchema, message: z.string() });

export type ResidentCreatedResponse = z.infer<typeof residentCreatedResponseSchema>;

export const residentActivityPageResponseSchema = z.object({
  data: z.array(residentActivitySchema),
  metadata: pageMetadataSchema,
});
