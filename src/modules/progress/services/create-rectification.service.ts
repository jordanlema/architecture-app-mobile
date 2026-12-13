import type { MessageResponse } from '@/lib/api/message-response.schema';
import { compressPhoto } from '@/lib/media/compress-photo';
import type { PhotoChanges } from '@/modules/progress/interfaces/photo-changes.interface';
import type { ProgressEntry } from '@/modules/progress/interfaces/progress-entry.interface';
import type { ProgressFormValues } from '@/modules/progress/schemas/progress-form.schema';
import type { RectificationFormValues } from '@/modules/progress/schemas/rectification.schema';
import { createRectificationAction } from '@/modules/progress/actions/create-rectification.action';
import { toUpdateProgressPayload } from '@/modules/progress/utils/progress.mapper';

export async function createRectification(
  projectId: string,
  entry: ProgressEntry,
  progress: ProgressFormValues,
  rectification: RectificationFormValues,
  photoChanges: PhotoChanges,
): Promise<MessageResponse> {
  const photoUris = await Promise.all(photoChanges.newPhotos.map(compressPhoto));
  const payload = toUpdateProgressPayload(progress, entry, photoChanges, new Date());
  return createRectificationAction(projectId, entry.id, {
    ...payload,
    notes: progress.notes ?? '',
    reason: rectification.reason,
  }, photoUris);
}
