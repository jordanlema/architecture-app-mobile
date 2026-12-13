import { z } from 'zod';

import { progressEntrySchema } from '@/modules/progress/schemas/progress-entry.schema';
import { progressPhotoSchema } from '@/modules/progress/schemas/progress-photo.schema';

const progressHistoryVersionSchema = z.object({
  version: z.number().int().positive(),
  quantity: z.number(),
  recordedAt: z.iso.datetime(),
  notes: z.string().nullable(),
  status: z.enum(['pending', 'returned', 'approved', 'voided']),
  observation: z.string().nullable(),
  changeReason: z.string().nullable(),
  createdBy: z.object({ id: z.string(), fullName: z.string() }),
  photos: z.array(progressPhotoSchema),
  createdAt: z.iso.datetime(),
});

const progressHistoryReviewSchema = z.object({
  action: z.string(),
  version: z.number().int().positive(),
  observation: z.string().nullable(),
  createdBy: z.object({ id: z.string(), fullName: z.string() }),
  reviewer: z.object({ id: z.string(), fullName: z.string() }),
  createdAt: z.iso.datetime(),
});

export const progressHistoryResponseSchema = z.object({
  data: progressEntrySchema.extend({
    versions: z.array(progressHistoryVersionSchema),
    reviews: z.array(progressHistoryReviewSchema),
  }),
});

export type ProgressHistoryVersion = z.infer<typeof progressHistoryVersionSchema>;
