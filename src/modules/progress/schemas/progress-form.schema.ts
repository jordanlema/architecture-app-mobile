import { z } from 'zod';

import { PROGRESS_DATE_MESSAGES } from '@/modules/progress/constants/progress.constants';

const QUANTITY_PATTERN = /^\d+(\.\d{1,2})?$/;

const progressFormSchema = z.object({
  budgetItemId: z.string().min(1, 'Selecciona un rubro'),
  quantity: z
    .string()
    .trim()
    .regex(QUANTITY_PATTERN, 'Ingresa una cantidad con hasta dos decimales')
    .transform(Number)
    .refine((quantity) => quantity > 0, 'Ingresa una cantidad mayor a cero'),
  recordedDate: z.iso.date('Usa una fecha válida con el formato AAAA-MM-DD'),
  notes: z.string().trim().transform((notes) => notes || undefined),
});

interface ProgressDateLimits {
  today: string;
  projectStartDate?: string;
}

// Las fechas AAAA-MM-DD se comparan como texto: el orden alfabético coincide con el de calendario.
export function createProgressFormSchema({ today, projectStartDate }: ProgressDateLimits) {
  return progressFormSchema
    .refine(({ recordedDate }) => recordedDate <= today, {
      path: ['recordedDate'],
      message: PROGRESS_DATE_MESSAGES.inFuture,
    })
    .refine(({ recordedDate }) => !projectStartDate || recordedDate >= projectStartDate, {
      path: ['recordedDate'],
      message: PROGRESS_DATE_MESSAGES.beforeProjectStart,
    });
}

export type ProgressFormInput = z.input<typeof progressFormSchema>;
export type ProgressFormValues = z.output<typeof progressFormSchema>;
