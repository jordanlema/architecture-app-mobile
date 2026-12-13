import { getDatabase } from '@/lib/db';
import { parseStoredJson } from '@/lib/db/stored-json';

export const snapshotRepository = {
  async read(userId: string, key: string): Promise<unknown> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ data: string }>(
      'SELECT data FROM offline_snapshots WHERE owner_id = ? AND key = ?',
      userId,
      key,
    );
    return row ? parseStoredJson(row.data) : null;
  },

  async save(userId: string, key: string, data: unknown): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO offline_snapshots (owner_id, key, data, saved_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(owner_id, key) DO UPDATE SET data = excluded.data, saved_at = excluded.saved_at`,
      userId,
      key,
      JSON.stringify(data),
      Date.now(),
    );
  },

  async remove(userId: string, key: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM offline_snapshots WHERE owner_id = ? AND key = ?', userId, key);
  },

  async clear(userId: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM offline_snapshots WHERE owner_id = ?', userId);
  },
};
