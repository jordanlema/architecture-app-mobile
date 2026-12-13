import { z } from 'zod';

const expenseSchema = z.object({
  id: z.string().min(1),
  category: z.object({ id: z.string().min(1), name: z.string() }),
  description: z.string(),
  vendor: z.string().nullable(),
  amount: z.number(),
  spentAt: z.iso.date(),
  status: z.enum(['pending', 'approved', 'rejected']),
  reviewObservation: z.string().nullable(),
  createdBy: z.object({ id: z.string(), fullName: z.string() }).nullable(),
  reviewedBy: z.object({ id: z.string(), fullName: z.string() }).nullable(),
  createdAt: z.iso.datetime(),
  reviewedAt: z.iso.datetime().nullable(),
});

export const expensesResponseSchema = z.object({ data: z.array(expenseSchema) });
export const expenseResponseSchema = z.object({ data: expenseSchema });
export const expenseSummaryResponseSchema = z.object({
  data: z.object({
    approvedTotal: z.number(),
    pendingCount: z.number().int().nonnegative(),
    categories: z.array(z.object({ category: z.string(), amount: z.number() })),
    recent: z.array(expenseSchema),
  }),
});

const createExpenseBaseSchema = z.object({
  categoryId: z.string().min(1, 'Selecciona una categoría'),
  description: z.string().trim().min(2, 'Describe el gasto').max(240),
  vendor: z.string().trim().max(180).transform((value) => value || undefined),
  amount: z.string().trim().regex(/^\d+(\.\d{1,2})?$/, 'Ingresa un monto válido').transform(Number)
    .refine((value) => value > 0, 'El monto debe ser mayor a cero'),
  spentAt: z.iso.date('Usa una fecha válida'),
});

interface ExpenseDateLimits {
  today: string;
  projectStartDate: string;
}

export function createExpenseSchema({ today, projectStartDate }: ExpenseDateLimits) {
  return createExpenseBaseSchema
    .refine(({ spentAt }) => spentAt <= today, {
      path: ['spentAt'],
      message: 'La fecha del gasto no puede estar en el futuro',
    })
    .refine(({ spentAt }) => spentAt >= projectStartDate, {
      path: ['spentAt'],
      message: 'La fecha del gasto no puede ser anterior al inicio de la obra',
    });
}

export const reviewExpenseSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
  observation: z.string().trim().max(2000).optional(),
}).refine((value) => value.decision !== 'rejected' || Boolean(value.observation), {
  path: ['observation'],
  message: 'Escribe el motivo del rechazo',
});

export type Expense = z.infer<typeof expenseSchema>;
export type ExpenseSummary = z.infer<typeof expenseSummaryResponseSchema>['data'];
export type CreateExpenseInput = z.input<typeof createExpenseBaseSchema>;
export type CreateExpensePayload = z.output<typeof createExpenseBaseSchema>;
export type ReviewExpenseInput = z.infer<typeof reviewExpenseSchema>;
