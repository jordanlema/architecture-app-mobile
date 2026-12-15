import { getDatabase } from '@/lib/db';
import { toPendingProgressList } from '@/modules/progress/utils/pending-progress.mapper';
import type { NewPendingProgress, PendingProgress } from '@/modules/progress/interfaces/pending-progress.interface';

export const progressOutboxRepository = {
  async add(userId: string, entry: NewPendingProgress): Promise<void> {
    const db = await getDatabase();
    const createdAt = Date.now();
    await db.runAsync(
      `INSERT INTO progress_outbox (id, owner_id, project_id, item_label, payload, photo_uris, status, created_at, attempt_count, next_attempt_at)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, 0, ?)`,
      entry.id,
      userId,
      entry.projectId,
      entry.itemLabel,
      JSON.stringify(entry.payload),
      JSON.stringify(entry.photoUris),
      createdAt,
      createdAt,
    );
  },

  async list(userId: string): Promise<PendingProgress[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<unknown>(
      `SELECT id, project_id, item_label, payload, photo_uris, status, error_message, created_at, attempt_count, next_attempt_at
       FROM progress_outbox WHERE owner_id = ? ORDER BY created_at`,
      userId,
    );
    return toPendingProgressList(rows);
  },

  async markFailed(userId: string, id: string, errorMessage: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync("UPDATE progress_outbox SET status = 'failed', error_message = ? WHERE owner_id = ? AND id = ?", errorMessage, userId, id);
  },

  async scheduleRetry(userId: string, id: string, nextAttemptAt: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      "UPDATE progress_outbox SET attempt_count = attempt_count + 1, next_attempt_at = ? WHERE owner_id = ? AND id = ? AND status = 'pending'",
      nextAttemptAt,
      userId,
      id,
    );
  },

  async remove(userId: string, id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM progress_outbox WHERE owner_id = ? AND id = ?', userId, id);
  },
};
