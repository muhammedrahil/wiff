import { config } from 'dotenv';
import { Pool } from '@neondatabase/serverless';
export async function migrationTarget() {
  const args = process.argv.slice(2);
  config({ path: args.find(arg => arg.startsWith('--env-file='))?.slice(11) ?? '.env.local', quiet: true });
  const expected = args.find(arg => arg.startsWith('--expected-branch='))?.slice(18);
  if (!expected || !/^br-[a-z0-9-]+$/.test(expected)) throw Error('Supply --expected-branch=<verified-Neon-branch-id>.');
  // Never silently promote the application's runtime connection to migration owner.
  const url = process.env.STORE_MIGRATION_DATABASE_URL;
  if (!url) throw Error('Configure STORE_MIGRATION_DATABASE_URL privately for the verified target.');
  const pool = new Pool({ connectionString: url, max: 1, connectionTimeoutMillis: 10000 });
  try {
    const result = await pool.query("SELECT current_setting('neon.branch_id',true) AS branch");
    if (result.rows[0]?.branch !== expected) throw Error('Migration target identity mismatch.');
    return pool;
  } catch { await pool.end(); throw Error('Migration target could not be verified. No migration was applied.'); }
}
