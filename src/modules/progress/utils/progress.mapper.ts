import { toLocalDateString } from '@/lib/calendar-date';
import type { Coordinates } from '@/lib/location';
import type { PhotoChanges } from '@/modules/progress/interfaces/photo-changes.interface';
import type { ProgressEntry } from '@/modules/progress/interfaces/progress-entry.interface';
import type {
  CreateProgressPayload,
  UpdateProgressPayload,
} from '@/modules/progress/interfaces/progress-payload.interface';
import type { ProgressFormInput, ProgressFormValues } from '@/modules/progress/schemas/progress-form.schema';
import { toRecordedAt } from '@/modules/progress/utils/progress-date';

export function createEmptyProgressForm(now: Date): ProgressFormInput {
  return { budgetItemId: '', quantity: '', recordedDate: toLocalDateString(now), notes: '' };
}

export function toProgressFormInput(entry: ProgressEntry): ProgressFormInput {
  return {
    budgetItemId: entry.budgetItem.id,
    quantity: String(entry.quantity),
    recordedDate: toLocalDateString(new Date(entry.recordedAt)),
    notes: entry.notes ?? '',
  };
}

export function toCreateProgressPayload(
  id: string,
  form: ProgressFormValues,
  now: Date,
  coordinates: Coordinates,
): CreateProgressPayload {
  return {
    id,
    budgetItemId: form.budgetItemId,
    quantity: form.quantity,
    recordedAt: toRecordedAt(form.recordedDate, now),
    notes: form.notes,
    ...coordinates,
  };
}

// Si el día no cambió se conserva la hora original del avance.
export function toUpdateProgressPayload(
  form: ProgressFormValues,
  entry: ProgressEntry,
  { removedPhotoIds }: PhotoChanges,
  now: Date,
): UpdateProgressPayload {
  const isSameDay = form.recordedDate === toLocalDateString(new Date(entry.recordedAt));

  return {
    quantity: form.quantity,
    notes: form.notes,
    recordedAt: isSameDay ? undefined : toRecordedAt(form.recordedDate, now),
    removedPhotoIds,
  };
}
