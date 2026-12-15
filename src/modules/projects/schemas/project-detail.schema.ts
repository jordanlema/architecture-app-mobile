import { z } from 'zod';

import { projectListItemSchema } from '@/modules/projects/schemas/project-list.schema';
import { residentContactSchema } from '@/modules/residents/schemas/resident.schema';

export const projectDetailSchema = projectListItemSchema.extend({
  resident: residentContactSchema.nullable(),
  client: z.string(),
  latitude: z.number().nullable().default(null),
  longitude: z.number().nullable().default(null),
  startDate: z.iso.date(),
  durationDays: z.number().int(),
  estimatedEndDate: z.iso.date(),
  approvedAdditionalDays: z.number().int().nonnegative().default(0),
  revisedDurationDays: z.number().int().positive().optional(),
  revisedEstimatedEndDate: z.iso.date().optional(),
  revisedContractBudget: z.number().nonnegative().optional(),
  totalBudget: z.number(),
  createdAt: z.iso.datetime(),
  // Las categorías del presupuesto se leen del resumen de avance; aquí solo hace falta saber si existe y su total.
  budget: z.object({ hasBudget: z.boolean(), total: z.number(), approvedIncidentAdditions: z.number().nonnegative().default(0) }),
});

export const projectDetailResponseSchema = z.object({ data: projectDetailSchema });
