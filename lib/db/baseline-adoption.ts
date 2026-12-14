import { SCHEMA_METADATA_SQL, type SchemaMetadata } from "./schema-inspection";
import type { MigrationBaseline, MigrationHistoryRow } from "./migration-baseline";

export interface MigrationStatement { text: string; values?: unknown[] }
export const HISTORY_SQL = `SELECT hash, created_at::text AS created_at FROM drizzle.__drizzle_migrations ORDER BY created_at,id`;
export const HISTORY_GUARD_SQL = `SELECT 1 / CASE WHEN COALESCE((SELECT jsonb_agg(jsonb_build_object('hash',hash,'created_at',created_at::text) ORDER BY created_at,id) FROM drizzle.__drizzle_migrations), '[]'::jsonb) = $1::jsonb THEN 1 ELSE 0 END AS history_unchanged`;

/** The exact parameterized transaction used by the CLI and isolated tests. */
export function baselineAdoptionStatements(baseline: MigrationBaseline, history: MigrationHistoryRow[], metadata: SchemaMetadata): MigrationStatement[] {
  const tables = Object.keys(metadata).sort();
  if (!tables.length || tables.some((name) => !/^[a-z_]+$/.test(name))) throw new Error("Unexpected schema reference");
  return [
    { text: "SET LOCAL lock_timeout = '5s'" }, { text: "SET LOCAL statement_timeout = '30s'" },
    { text: "SELECT pg_advisory_xact_lock(hashtextextended('commerce-migrations', 0))" },
    { text: `LOCK TABLE ${tables.map((name) => `public."${name}"`).join(",")} IN SHARE MODE` },
    { text: "LOCK TABLE drizzle.__drizzle_migrations IN SHARE ROW EXCLUSIVE MODE" },
    { text: HISTORY_GUARD_SQL, values: [JSON.stringify(history)] },
    { text: `SELECT 1 / CASE WHEN metadata = $1::jsonb THEN 1 ELSE 0 END AS schema_unchanged FROM (${SCHEMA_METADATA_SQL}) s`, values: [JSON.stringify(metadata)] },
    { text: `CREATE TABLE drizzle.__commerce_migration_baseline (id integer PRIMARY KEY CHECK (id=1),
      through_index integer NOT NULL, through_hash text NOT NULL, history_count integer NOT NULL,
      history_hash text NOT NULL, schema_hash text NOT NULL, adopted_at timestamptz NOT NULL DEFAULT now())` },
    { text: `INSERT INTO drizzle.__commerce_migration_baseline(id,through_index,through_hash,history_count,history_hash,schema_hash)
      VALUES (1,$1,$2,$3,$4,$5)`, values: [baseline.throughIndex, baseline.throughHash, baseline.historyCount, baseline.historyHash, baseline.schemaHash] },
  ];
}
