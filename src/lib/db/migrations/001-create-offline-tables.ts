import type { SQLiteDatabase } from 'expo-sqlite';

export async function createOfflineTables(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    -- Última respuesta del servidor de cada consulta que debe verse sin conexión.
    CREATE TABLE offline_snapshots (
      owner_id TEXT NOT NULL,
      key TEXT NOT NULL,
      data TEXT NOT NULL,
      saved_at INTEGER NOT NULL,
      PRIMARY KEY (owner_id, key)
    );

    -- Avances registrados en el teléfono que aún no llegan al servidor.
    CREATE TABLE progress_outbox (
      id TEXT PRIMARY KEY NOT NULL,
      owner_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      item_label TEXT NOT NULL,
      payload TEXT NOT NULL,
      photo_uris TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending', 'failed')),
      error_message TEXT,
      created_at INTEGER NOT NULL,
      attempt_count INTEGER NOT NULL DEFAULT 0,
      next_attempt_at INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX idx_progress_outbox_owner ON progress_outbox (owner_id, created_at);
  `);
}
