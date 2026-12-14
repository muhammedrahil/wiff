export function pendingMigrations<T extends { hash: string; folderMillis: number }>(
  migrations: T[], applied: Array<{ hash: string; created_at: string | number | null }>,
): T[] {
  const history = [...applied].sort((a, b) => Number(a.created_at) - Number(b.created_at));
  for (const [index, entry] of history.entries()) {
    const expected = migrations[index];
    if (!expected || entry.created_at === null || expected.folderMillis !== Number(entry.created_at) || expected.hash !== entry.hash) {
      throw new Error("Migration history does not match the checked-in baseline. No migration was applied. Reconcile the existing schema/history before using the normal migration workflow.");
    }
  }
  return migrations.slice(history.length);
}
