import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { SCHEMA_METADATA_SQL, type SchemaMetadata } from "../../lib/db/schema-inspection";

export async function referenceSchema(throughIndex: number): Promise<SchemaMetadata> {
  const reference = new PGlite();
  try {
    const journal = JSON.parse(await readFile("drizzle/meta/_journal.json", "utf8")) as { entries: { tag: string }[] };
    if (!Number.isSafeInteger(throughIndex) || throughIndex < 0 || throughIndex >= journal.entries.length) throw new Error("Invalid schema reference");
    await reference.exec(await readFile("drizzle/bootstrap/legacy-analytics.sql", "utf8"));
    for (const { tag } of journal.entries.slice(0, throughIndex + 1)) await reference.exec(await readFile(`drizzle/${tag}.sql`, "utf8"));
    const result = await reference.query<{ metadata: SchemaMetadata }>(SCHEMA_METADATA_SQL);
    return result.rows[0].metadata;
  } finally { await reference.close(); }
}
