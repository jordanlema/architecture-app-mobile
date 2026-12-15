import { z } from 'zod';

import { parseStoredJson } from '@/lib/db/stored-json';
import { createProgressPayloadSchema, pendingProgressRowSchema } from '@/modules/progress/schemas/pending-progress.schema';
import type { PendingProgress } from '@/modules/progress/interfaces/pending-progress.interface';

const photoUrisSchema = z.array(z.string());

// Una fila dañada se ignora: no se puede enviar ni mostrar con datos incompletos.
function toPendingProgress(row: unknown): PendingProgress | null {
  const parsedRow = pendingProgressRowSchema.safeParse(row);
  if (!parsedRow.success) return null;

  const payload = createProgressPayloadSchema.safeParse(parseStoredJson(parsedRow.data.payload));
  const photoUris = photoUrisSchema.safeParse(parseStoredJson(parsedRow.data.photo_uris));
  if (!payload.success || !photoUris.success) return null;

  return {
    id: parsedRow.data.id,
    projectId: parsedRow.data.project_id,
    itemLabel: parsedRow.data.item_label,
    payload: payload.data,
    photoUris: photoUris.data,
    status: parsedRow.data.status,
    errorMessage: parsedRow.data.error_message,
    createdAt: parsedRow.data.created_at,
    attemptCount: parsedRow.data.attempt_count,
    nextAttemptAt: parsedRow.data.next_attempt_at,
  };
}

export function toPendingProgressList(rows: unknown[]): PendingProgress[] {
  return rows.map(toPendingProgress).filter((entry) => entry !== null);
}
