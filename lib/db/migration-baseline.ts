import { createHash } from "node:crypto";
import { pendingMigrations } from "./migration-history";
import { MigrationSafetyError } from "./migration-error";

export interface MigrationHistoryRow { hash: string; created_at: string | number | null }
export interface MigrationBaseline {
  throughIndex: number; throughHash: string; historyCount: number; historyHash: string; schemaHash: string;
}
export const BASELINE_THROUGH_INDEX = 8;
export function historyFingerprint(history: MigrationHistoryRow[]) {
  return createHash("sha256").update(JSON.stringify(history.map((row) => ({ hash: row.hash, created_at: String(row.created_at) })))).digest("hex");
}
export function baselinePendingMigrations<T extends { hash: string; folderMillis: number }>(migrations: T[], history: MigrationHistoryRow[], baseline?: MigrationBaseline): T[] {
  if (!baseline) return pendingMigrations(migrations, history);
  if (baseline.throughIndex !== BASELINE_THROUGH_INDEX || migrations[baseline.throughIndex]?.hash !== baseline.throughHash ||
    !/^[a-f0-9]{64}$/.test(baseline.schemaHash) || !Number.isSafeInteger(baseline.historyCount) || baseline.historyCount < 0 || history.length < baseline.historyCount ||
    historyFingerprint(history.slice(0, baseline.historyCount)) !== baseline.historyHash) {
    throw new MigrationSafetyError("Reviewed migration baseline no longer matches the schema release or historical journal. No migration was applied.");
  }
  const next = migrations[baseline.throughIndex + 1];
  if (next && history.slice(0, baseline.historyCount).some((row) => row.created_at === null || !Number.isSafeInteger(Number(row.created_at)) || Number(row.created_at) >= next.folderMillis)) {
    throw new MigrationSafetyError("Historical journal overlaps new migrations. Review the baseline before proceeding.");
  }
  return pendingMigrations(migrations.slice(baseline.throughIndex + 1), history.slice(baseline.historyCount));
}
