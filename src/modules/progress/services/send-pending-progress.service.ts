import { deletePhotoFolder } from '@/lib/media/photo-folder';
import { isSameSession, useSessionStore } from '@/lib/session';
import { createProgressAction } from '@/modules/progress/actions/create-progress.action';
import type { PendingProgress } from '@/modules/progress/interfaces/pending-progress.interface';
import { isTemporarySendFailure } from '@/modules/progress/utils/is-temporary-send-failure';

interface SendPendingResult {
  sentCount: number;
  failedCount: number;
}

type SendOutcome = 'sent' | 'failed' | 'retry-later';

const NOTHING_SENT: SendPendingResult = { sentCount: 0, failedCount: 0 };
const RETRY_BASE_MS = 1000;
const RETRY_MAX_MS = 5 * 60 * 1000;

// La cola se envía desde varios disparadores (red, foco, registro): si ya se está enviando, se comparte ese envío.
let running: Promise<SendPendingResult> | undefined;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let retryTimerAt = 0;

export function sendPendingProgress(): Promise<SendPendingResult> {
  running ??= sendAll()
    .catch(() => NOTHING_SENT)
    .finally(() => {
      running = undefined;
    });
  return running;
}

async function sendAll(): Promise<SendPendingResult> {
  const session = useSessionStore.getState().session;
  if (!session) return NOTHING_SENT;

  // Import lazy: evita que expo-sqlite se cargue al arrancar el módulo (necesario para Expo Go).
  const { progressOutboxRepository } = await import('@/modules/progress/repositories/progress-outbox.repository').catch(() => ({ progressOutboxRepository: null }));
  if (!progressOutboxRepository) return NOTHING_SENT;

  const result = { ...NOTHING_SENT };
  const entries = await progressOutboxRepository.list(session.userId);
  const pendingEntries = entries.filter(({ status }) => status === 'pending');
  for (const entry of pendingEntries) {
    if (!isSameSession(session)) break;
    if (entry.nextAttemptAt > Date.now()) {
      scheduleRetrySend(entry.nextAttemptAt);
      continue;
    }

    const outcome = await sendOne(entry, session, progressOutboxRepository);
    if (outcome === 'retry-later') break;
    if (outcome === 'sent') result.sentCount += 1;
    if (outcome === 'failed') result.failedCount += 1;
  }
  return result;
}

async function sendOne(
  entry: PendingProgress,
  session: NonNullable<ReturnType<typeof useSessionStore.getState>['session']>,
  progressOutboxRepository: {
    markFailed: (userId: string, id: string, message: string) => Promise<void>;
    remove: (userId: string, id: string) => Promise<void>;
    scheduleRetry: (userId: string, id: string, nextAttemptAt: number) => Promise<void>;
  },
): Promise<SendOutcome> {
  try {
    await createProgressAction(entry.projectId, entry.payload, entry.photoUris);
  } catch (error) {
    if (!isSameSession(session)) return 'retry-later';
    if (isTemporarySendFailure(error)) {
      const nextAttemptAt = Date.now() + Math.round(retryDelay(entry.attemptCount));
      await progressOutboxRepository.scheduleRetry(session.userId, entry.id, nextAttemptAt);
      scheduleRetrySend(nextAttemptAt);
      return 'retry-later';
    }
    await progressOutboxRepository.markFailed(session.userId, entry.id, error instanceof Error ? error.message : String(error));
    return 'failed';
  }

  if (!isSameSession(session)) return 'retry-later';
  await progressOutboxRepository.remove(session.userId, entry.id);
  deletePhotoFolder(entry.id);
  return 'sent';
}

function retryDelay(attemptCount: number): number {
  const exponentialDelay = Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** Math.min(attemptCount, 8));
  return exponentialDelay * (0.5 + Math.random());
}

function scheduleRetrySend(retryAt: number): void {
  if (retryTimer && retryTimerAt <= retryAt) return;
  if (retryTimer) clearTimeout(retryTimer);
  retryTimerAt = retryAt;
  retryTimer = setTimeout(() => {
    retryTimer = undefined;
    retryTimerAt = 0;
    void sendPendingProgress();
  }, Math.max(0, retryAt - Date.now()));
}
