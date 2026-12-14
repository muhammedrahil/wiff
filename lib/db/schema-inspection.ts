import { createHash } from "node:crypto";

export const SCHEMA_METADATA_SQL = `SELECT jsonb_object_agg(t.relname, jsonb_build_object(
  'columns', (SELECT jsonb_agg(jsonb_build_object('name', a.attname, 'type', format_type(a.atttypid, a.atttypmod),
    'notNull', a.attnotnull, 'default', pg_get_expr(d.adbin,d.adrelid), 'collation', (SELECT collname FROM pg_collation WHERE oid=a.attcollation)) ORDER BY a.attname)
    FROM pg_attribute a LEFT JOIN pg_attrdef d ON d.adrelid=a.attrelid AND d.adnum=a.attnum
    WHERE a.attrelid=t.oid AND a.attnum>0 AND NOT a.attisdropped),
  'constraints', COALESCE((SELECT jsonb_agg(jsonb_build_object('kind', c.contype,
    'columns', (SELECT array_agg(a.attname ORDER BY k.n) FROM unnest(c.conkey) WITH ORDINALITY k(id,n) JOIN pg_attribute a ON a.attrelid=c.conrelid AND a.attnum=k.id),
    'target', (SELECT relname FROM pg_class WHERE oid=c.confrelid),
    'targetSchema', (SELECT nspname FROM pg_namespace n JOIN pg_class r ON r.relnamespace=n.oid WHERE r.oid=c.confrelid),
    'targetColumns', (SELECT array_agg(a.attname ORDER BY k.n) FROM unnest(c.confkey) WITH ORDINALITY k(id,n) JOIN pg_attribute a ON a.attrelid=c.confrelid AND a.attnum=k.id),
    'onDelete', c.confdeltype, 'onUpdate', c.confupdtype, 'match', c.confmatchtype, 'validated', c.convalidated,
    'deferred', c.condeferred, 'deferrable', c.condeferrable, 'check', pg_get_expr(c.conbin,c.conrelid)) ORDER BY c.oid)
    FROM pg_constraint c WHERE c.conrelid=t.oid AND c.contype IN ('p','u','f','c')), '[]'::jsonb),
  'indexes', COALESCE((SELECT jsonb_agg(jsonb_build_object('unique', x.indisunique, 'valid', x.indisvalid,
    'definition', regexp_replace(pg_get_indexdef(x.indexrelid), '^CREATE (UNIQUE )?INDEX [^ ]+ ON [^ ]+ USING ', 'INDEX USING '),
    'method', am.amname, 'columns', (SELECT array_agg(pg_get_indexdef(x.indexrelid,k,true) ORDER BY k) FROM generate_series(1,x.indnatts) k),
    'predicate', pg_get_expr(x.indpred,x.indrelid)) ORDER BY x.indexrelid) FROM pg_index x JOIN pg_class ix ON ix.oid=x.indexrelid JOIN pg_am am ON am.oid=ix.relam
    WHERE x.indrelid=t.oid), '[]'::jsonb),
  'policies', COALESCE((SELECT jsonb_agg(jsonb_build_object('cmd',p.cmd,'roles',p.roles,'qual',p.qual,'withCheck',p.with_check,'permissive',p.permissive) ORDER BY p.policyname)
    FROM pg_policies p WHERE p.schemaname='public' AND p.tablename=t.relname), '[]'::jsonb),
  'triggers', COALESCE((SELECT jsonb_agg(jsonb_build_object('definition',pg_get_triggerdef(g.oid),'function',pg_get_functiondef(g.tgfoid)) ORDER BY g.tgname) FROM pg_trigger g WHERE g.tgrelid=t.oid AND NOT g.tgisinternal), '[]'::jsonb),
  'rls', t.relrowsecurity, 'forceRls', t.relforcerowsecurity
)) AS metadata FROM pg_class t JOIN pg_namespace n ON n.oid=t.relnamespace
WHERE n.nspname='public' AND t.relkind IN ('r','p')`;

export type SchemaMetadata = Record<string, { columns: Array<{ name: string; type: string; notNull: boolean; default: string | null; collation: string | null }>;
  constraints: unknown[]; indexes: unknown[]; policies: unknown[]; triggers: unknown[]; rls: boolean; forceRls: boolean }>;

function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object") return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b))
    .map(([key, item]) => `${JSON.stringify(key)}:${stable(item)}`).join(",")}}`;
  return JSON.stringify(value) ?? "null";
}
const sortedSet = (items: unknown[]) => items.map(stable).sort();
export function schemaFingerprint(metadata: SchemaMetadata) {
  const normalized = Object.fromEntries(Object.entries(metadata).map(([name, table]) => [name, {
    ...table, columns: [...table.columns].sort((a,b) => a.name.localeCompare(b.name)),
    constraints: sortedSet(table.constraints), indexes: sortedSet(table.indexes), policies: sortedSet(table.policies), triggers: sortedSet(table.triggers),
  }]));
  return createHash("sha256").update(stable(normalized)).digest("hex");
}
export function compareSchemas(expected: SchemaMetadata, actual: SchemaMetadata, options: { allowValidatedPromotions?: boolean } = {}) {
  const differences: Array<{ path: string; kind: "missing" | "unexpected" | "changed" }> = [];
  for (const name of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
    if (!expected[name]) { differences.push({ path: name, kind: "unexpected" }); continue; }
    if (!actual[name]) { differences.push({ path: name, kind: "missing" }); continue; }
    const reference = expected[name];
    const observed = actual[name];
    for (const column of reference.columns) {
      const other = observed.columns.find((candidate) => candidate.name === column.name);
      if (!other) { differences.push({ path: `${name}.${column.name}`, kind: "missing" }); continue; }
      for (const field of ["type", "notNull", "default", "collation"] as const) if (column[field] !== other[field]) differences.push({ path: `${name}.${column.name}.${field}`, kind: "changed" });
    }
    for (const column of observed.columns) if (!reference.columns.some((candidate) => candidate.name === column.name)) differences.push({ path: `${name}.${column.name}`, kind: "unexpected" });
    const constraints = options.allowValidatedPromotions ? observed.constraints.map((value) => {
      if (!value || typeof value !== "object" || !("validated" in value) || value.validated !== true) return value;
      const prior = reference.constraints.find((candidate) => candidate && typeof candidate === "object" && "validated" in candidate && candidate.validated === false &&
        stable({ ...candidate, validated: null }) === stable({ ...value, validated: null }));
      return prior ? { ...value, validated: false } : value;
    }) : observed.constraints;
    if (stable(sortedSet(reference.constraints)) !== stable(sortedSet(constraints))) differences.push({ path: `${name}.constraints`, kind: "changed" });
    for (const field of ["indexes", "policies", "triggers"] as const) if (stable(sortedSet(reference[field])) !== stable(sortedSet(observed[field]))) differences.push({ path: `${name}.${field}`, kind: "changed" });
    for (const field of ["rls", "forceRls"] as const) if (reference[field] !== observed[field]) differences.push({ path: `${name}.${field}`, kind: "changed" });
  }
  return { compatible: differences.length === 0, differences: differences.sort((a,b) => a.path.localeCompare(b.path)),
    expectedFingerprint: schemaFingerprint(expected), actualFingerprint: schemaFingerprint(actual) };
}
