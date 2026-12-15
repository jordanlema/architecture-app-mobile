import type { SQLiteDatabase } from 'expo-sqlite';

import { createOfflineTables } from '@/lib/db/migrations/001-create-offline-tables';
import { addOutboxRetryColumns } from '@/lib/db/migrations/002-add-outbox-retry';

type Migration = (db: SQLiteDatabase) => Promise<void>;

// Cada cambio de esquema se agrega al final; PRAGMA user_version guarda cuántas ya corrieron.
const migrations: Migration[] = [createOfflineTables, addOutboxRetryColumns];

export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL');

  const row = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version',
  );
  let version = row?.user_version ?? 0;

  while (version < migrations.length) {
    const migration = migrations[version];
    const nextVersion = version + 1;

    await db.withTransactionAsync(async () => {
      await migration(db);
      await db.execAsync(`PRAGMA user_version = ${nextVersion}`);
    });

    version = nextVersion;
  }
}
