import { readMigrationFiles } from 'drizzle-orm/migrator';
import { baselinePendingMigrations, type MigrationBaseline, type MigrationHistoryRow } from '../lib/db/migration-baseline';
import { HISTORY_SQL } from '../lib/db/baseline-adoption';
import { migrationApplicationStatements } from '../lib/db/migration-application';
import { SCHEMA_METADATA_SQL, compareSchemas } from '../lib/db/schema-inspection';
import { referenceSchema } from './lib/schema-reference';
import { migrationTarget } from './lib/store-migration-target';
import { MigrationSafetyError } from '../lib/db/migration-error';
async function main() {
  const pool = await migrationTarget();
  try {
    const migrations = readMigrationFiles({ migrationsFolder: './drizzle' });
    const journal = (await pool.query("SELECT to_regclass('drizzle.__drizzle_migrations') IS NOT NULL AS present")).rows[0];
    if (!journal.present) throw new MigrationSafetyError('A reviewed bootstrap/baseline is required.');
    const history = (await pool.query<MigrationHistoryRow>(HISTORY_SQL)).rows;
    let baseline: MigrationBaseline | undefined;
    if ((await pool.query("SELECT to_regclass('drizzle.__commerce_migration_baseline') IS NOT NULL AS present")).rows[0].present) {
      const row = (await pool.query('SELECT * FROM drizzle.__commerce_migration_baseline WHERE id=1')).rows[0];
      if (!row) throw new MigrationSafetyError('Reviewed baseline is missing.');
      baseline = { throughIndex: row.through_index, throughHash: row.through_hash, historyCount: row.history_count, historyHash: row.history_hash, schemaHash: row.schema_hash };
    }
    const pending = baselinePendingMigrations(migrations, history, baseline);
    if (pending.some(m => m.sql.some(s => /DROP TABLE|UPDATE "product_variants" SET "manage_inventory" = false/i.test(s))))
      throw new MigrationSafetyError('Refusing historical catalog rebuild/inventory reset. Review the baseline.');
    const metadata = (await pool.query(SCHEMA_METADATA_SQL)).rows[0].metadata;
    const reference = await referenceSchema(migrations.length - pending.length - 1);
    const comparison = compareSchemas(reference, metadata, { allowValidatedPromotions: true });
    if (!comparison.compatible) {
      console.log(JSON.stringify({ compatible: false, differences: comparison.differences }));
      throw new MigrationSafetyError('Refusing migration: schema differs from the reviewed baseline/release.');
    }
    if (!process.argv.includes('--apply')) { console.log(JSON.stringify({ mode: 'read-only', pendingMigrations: pending.length, applyRequires: '--apply with the same verified branch' })); return; }
    if (pending.length) {
      await pool.query('BEGIN');
      for (const statement of migrationApplicationStatements(pending, history, metadata)) await pool.query(statement.text, statement.values);
      await pool.query('COMMIT');
    }
    console.log(JSON.stringify({ applied: pending.length }));
  } finally { await pool.query('ROLLBACK').catch(() => {}); await pool.end(); }
}
main().catch((error: unknown) => {
  console.error(error instanceof Error && /baseline|Refusing|bootstrap|Supply|Configure|Migration target/.test(error.message)
    ? error.message : 'Migration failed safely. Review schema and history before retrying.');
  process.exitCode = 1;
});
