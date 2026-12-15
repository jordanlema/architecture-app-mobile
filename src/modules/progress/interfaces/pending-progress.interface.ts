import type { z } from 'zod';

import type { CreateProgressPayload } from '@/modules/progress/interfaces/progress-payload.interface';
import type { pendingProgressRowSchema } from '@/modules/progress/schemas/pending-progress.schema';

// pending: espera conexión. failed: el servidor lo rechazó y el usuario debe descartarlo.
type PendingProgressStatus = z.infer<typeof pendingProgressRowSchema>['status'];

export interface PendingProgress {
  id: string;
  projectId: string;
  itemLabel: string;
  payload: CreateProgressPayload;
  photoUris: string[];
  status: PendingProgressStatus;
  errorMessage: string | null;
  createdAt: number;
  attemptCount: number;
  nextAttemptAt: number;
}

export type NewPendingProgress = Pick<PendingProgress, 'id' | 'projectId' | 'itemLabel' | 'payload' | 'photoUris'>;
