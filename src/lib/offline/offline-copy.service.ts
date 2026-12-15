import type { z } from 'zod';

import { isConnectionError } from '@/lib/api/error';
import { isSameSession, useSessionStore } from '@/lib/session';

interface OfflineCopyRequest<T> {
  key: string;
  schema: z.ZodType<T>;
  download: () => Promise<T>;
  signal?: AbortSignal;
}

// Import lazy: evita que expo-sqlite se cargue al arrancar el módulo (necesario para Expo Go).
async function getRepository() {
  const { snapshotRepository } = await import('@/lib/offline/snapshot.repository');
  return snapshotRepository;
}

// Pide los datos al servidor y guarda una copia; sin conexión responde con la última copia guardada.
export async function loadWithOfflineCopy<T>({ key, schema, download, signal }: OfflineCopyRequest<T>): Promise<T> {
  const session = useSessionStore.getState().session;
  if (!session) return download();

  try {
    const data = await download();
    // Si la copia no se puede guardar, los datos igual se muestran: solo se pierde el modo sin conexión.
    if (isSameSession(session, signal)) {
      const repo = await getRepository().catch(() => null);
      if (repo) await repo.save(session.userId, key, data).catch(() => undefined);
    }
    return data;
  } catch (error) {
    if (!isConnectionError(error)) throw error;
    const repo = await getRepository().catch(() => null);
    if (!repo) throw error;
    const copy = schema.safeParse(await repo.read(session.userId, key));
    if (!copy.success) throw error;
    return copy.data;
  }
}
