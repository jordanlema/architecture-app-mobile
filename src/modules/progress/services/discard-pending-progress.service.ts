import { deletePhotoFolder } from '@/lib/media/photo-folder';
import { NO_SESSION_MESSAGE } from '@/modules/progress/constants/progress.constants';
import { useSessionStore } from '@/lib/session';

export async function discardPendingProgress(id: string): Promise<void> {
  const session = useSessionStore.getState().session;
  if (!session) throw new Error(NO_SESSION_MESSAGE);

  // Import lazy: evita que expo-sqlite se cargue al arrancar el módulo (necesario para Expo Go).
  const { progressOutboxRepository } = await import('@/modules/progress/repositories/progress-outbox.repository');
  await progressOutboxRepository.remove(session.userId, id);
  deletePhotoFolder(id);
}
