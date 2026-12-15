import { randomUUID } from 'expo-crypto';

import { getCurrentCoordinates } from '@/lib/location';
import { compressPhoto } from '@/lib/media/compress-photo';
import type { LocalPhoto } from '@/lib/media/local-photo.interface';
import { copyToPhotoFolder, deletePhotoFolder } from '@/lib/media/photo-folder';
import { useSessionStore } from '@/lib/session';
import { LOCATION_REQUIRED_MESSAGES, NO_SESSION_MESSAGE } from '@/modules/progress/constants/progress.constants';
import type { ProgressFormValues } from '@/modules/progress/schemas/progress-form.schema';
import { toCreateProgressPayload } from '@/modules/progress/utils/progress.mapper';

export interface QueueProgressInput {
  form: ProgressFormValues;
  photos: LocalPhoto[];
  itemLabel: string;
}

// Registrar un avance solo lo guarda en la cola del teléfono; el envío ocurre aparte.
export async function queueProgress(projectId: string, { form, photos, itemLabel }: QueueProgressInput): Promise<void> {
  const session = useSessionStore.getState().session;
  if (!session) throw new Error(NO_SESSION_MESSAGE);

  const location = await getCurrentCoordinates();
  if (location.status !== 'captured') throw new Error(LOCATION_REQUIRED_MESSAGES[location.status]);

  const id = randomUUID();
  try {
    const photoUris = await copyToPhotoFolder(id, await Promise.all(photos.map(compressPhoto)));
    const payload = toCreateProgressPayload(id, form, new Date(), location.coordinates);
    // Import lazy: evita que expo-sqlite se cargue al arrancar el módulo (necesario para Expo Go).
    const { progressOutboxRepository } = await import('@/modules/progress/repositories/progress-outbox.repository');
    await progressOutboxRepository.add(session.userId, { id, projectId, itemLabel, payload, photoUris });
  } catch (error) {
    deletePhotoFolder(id);
    throw new Error('No se pudo guardar el avance en el teléfono.', { cause: error });
  }
}
