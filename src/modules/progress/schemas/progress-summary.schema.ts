import { z } from 'zod';

export const progressSummaryItemSchema = z.object({
  budgetItemId: z.string().min(1),
  code: z.string().nullable(),
  description: z.string(),
  unit: z.string(),
  plannedQuantity: z.number(),
  executedQuantity: z.number(),
  remainingQuantity: z.number(),
  progressPercent: z.number(),
});

export const progressSummaryCategorySchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  progressPercent: z.number(),
  items: z.array(progressSummaryItemSchema),
});

export const progressSummarySchema = z.object({
  project: z.object({
    name: z.string(),
    location: z.string(),
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
    // Opcional: una copia guardada o un servidor anterior pueden no traerla; sin ella no se valida el inicio.
    startDate: z.iso.date().optional(),
  }),
  categories: z.array(progressSummaryCategorySchema),
});

export const progressSummaryResponseSchema = z.object({ data: progressSummarySchema });
