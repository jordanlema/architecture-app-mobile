import type { SQLiteDatabase } from 'expo-sqlite';

export async function addOutboxRetryColumns(db: SQLiteDatabase): Promise<void> {
  const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(progress_outbox)');
  const names = new Set(columns.map(({ name }) => name));
  if (!names.has('attempt_count')) {
    await db.execAsync('ALTER TABLE progress_outbox ADD COLUMN attempt_count INTEGER NOT NULL DEFAULT 0');
  }
  if (!names.has('next_attempt_at')) {
    await db.execAsync('ALTER TABLE progress_outbox ADD COLUMN next_attempt_at INTEGER NOT NULL DEFAULT 0');
  }
}
