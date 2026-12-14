import { HISTORY_GUARD_SQL, type MigrationStatement } from './baseline-adoption';
import type { MigrationHistoryRow } from './migration-baseline';
import { SCHEMA_METADATA_SQL, type SchemaMetadata } from './schema-inspection';

/** Recheck the reviewed history and schema under locks, then commit DDL and journal together. */
export function migrationApplicationStatements(pending: Array<{ sql: string[]; hash: string; folderMillis: number }>,
  history: MigrationHistoryRow[], metadata: SchemaMetadata): MigrationStatement[] {
  const tables = Object.keys(metadata).sort();
  if (!tables.length || tables.some(name => !/^[a-z_]+$/.test(name))) throw Error('Unexpected schema reference');
  return [
    { text: "SET LOCAL lock_timeout='5s'" }, { text: "SET LOCAL statement_timeout='60s'" },
    { text: "SELECT pg_advisory_xact_lock(hashtextextended('commerce-migrations',0))" },
    { text: 'LOCK TABLE drizzle.__drizzle_migrations IN SHARE ROW EXCLUSIVE MODE' },
    { text: HISTORY_GUARD_SQL, values: [JSON.stringify(history)] },
    { text: `LOCK TABLE ${tables.map(name => `public."${name}"`).join(',')} IN SHARE MODE` },
    { text: `SELECT 1 / CASE WHEN metadata=$1::jsonb THEN 1 ELSE 0 END FROM (${SCHEMA_METADATA_SQL}) s`, values: [JSON.stringify(metadata)] },
    ...pending.flatMap(migration => [
      ...migration.sql.filter(text => text.trim()).map(text => ({ text })),
      { text: 'INSERT INTO drizzle.__drizzle_migrations(hash,created_at) VALUES ($1,$2)', values: [migration.hash, migration.folderMillis] },
    ]),
  ];
}
