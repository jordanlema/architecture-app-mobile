import { z } from 'zod';

import type { LocalPhoto } from '@/lib/media/local-photo.interface';
import { INCIDENT_SEVERITIES } from '@/modules/incidents/constants/incident.constants';

const incidentSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  reason: z.string(),
  discoveredAt: z.iso.date(),
  severity: z.enum(INCIDENT_SEVERITIES),
  proposedCategory: z.string(),
  proposedDescription: z.string(),
  unit: z.string(),
  quantity: z.number(),
  status: z.enum(['reported', 'budgeted', 'rejected']),
  reviewObservation: z.string().nullable(),
  reportedBy: z.object({ id: z.string(), fullName: z.string() }).nullable(),
  reviewedBy: z.object({ id: z.string(), fullName: z.string() }).nullable(),
  budgetItemId: z.string().nullable(),
  approvedAdditionalDays: z.number().int().nonnegative().default(0),
  photos: z.array(z.object({ id: z.string().min(1), url: z.string().min(1) })),
  createdAt: z.string(),
  reviewedAt: z.string().nullable(),
});

export const incidentsResponseSchema = z.object({ data: z.array(incidentSchema) });
export const createIncidentSchema = z.object({
  title: z.string().trim().min(2, 'Escribe el nombre del imprevisto').max(160),
  reason: z.string().trim().min(2, 'Describe qué ocurrió').max(2000),
  discoveredAt: z.iso.date('Usa una fecha válida'),
  severity: z.enum(INCIDENT_SEVERITIES, 'Selecciona la gravedad del imprevisto'),
  proposedCategory: z.string().trim().min(1, 'Indica la categoría').max(120),
  proposedDescription: z.string().trim().min(1, 'Indica el rubro').max(240),
  unit: z.string().trim().min(1, 'Indica la unidad').max(20),
  quantity: z.string().trim().regex(/^\d+(\.\d{1,4})?$/, 'Ingresa una cantidad válida')
    .transform(Number).refine((value) => value > 0, 'La cantidad debe ser mayor a cero'),
});

export const reviewIncidentSchema = z.discriminatedUnion('decision', [
  z.object({ decision: z.literal('approve'), unitPrice: z.string().trim()
    .regex(/^\d+(\.\d{1,4})?$/, 'Ingresa un precio válido')
    .transform(Number).refine((value) => value >= 0, 'El precio no puede ser negativo'),
    additionalDays: z.string().trim().regex(/^\d+$/, 'Ingresa un número entero de días')
      .transform(Number).refine((value) => value <= 3650, 'El plazo adicional no puede superar 10 años') }),
  z.object({ decision: z.literal('reject'), observation: z.string().trim()
    .min(2, 'Escribe la observación').max(2000) }),
]);

export type Incident = z.infer<typeof incidentSchema>;
export type CreateIncidentInput = z.input<typeof createIncidentSchema>;
export type CreateIncidentPayload = Omit<z.output<typeof createIncidentSchema>, 'quantity'> & { quantity: number };
export interface CreateIncidentSubmission {
  input: CreateIncidentPayload;
  photos: LocalPhoto[];
}
export type ReviewIncidentPayload = z.output<typeof reviewIncidentSchema>;
