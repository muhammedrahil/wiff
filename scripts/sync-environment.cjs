const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('dotenv');
const { entries, renderExample } = require('./environment-catalog.cjs');

function referencedKeys(root) {
  const found = new Set();
  const files = [];
  for (const dir of ['app', 'lib', 'components', 'hooks', 'scripts']) {
    const base = path.join(root, dir);
    if (!fs.existsSync(base)) continue;
    for (const item of fs.readdirSync(base, { recursive: true })) if (/\.(ts|tsx|cjs)$/.test(item)) files.push(path.join(base, item));
  }
  for (const file of ['next.config.ts', 'drizzle.config.ts', 'proxy.ts']) if (fs.existsSync(path.join(root, file))) files.push(path.join(root, file));
  for (const file of files) {
    const source = fs.readFileSync(file, 'utf8');
    for (const match of source.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)|process\.env\[['"]([A-Z][A-Z0-9_]*)['"]\]|requiredEnv\(['"]([A-Z][A-Z0-9_]*)['"]\)/g)) {
      const key = match[1] || match[2] || match[3];
      // Runtime/toolchain-owned process values must never be generated as blank
      // application configuration (in particular PATH for the CLI launcher).
      if (!['NODE_ENV','PATH','VERCEL'].includes(key)) found.add(key);
    }
  }
  return found;
}
function syncEnvironment(root, write = false) {
  const known = new Set(entries.map(entry => entry.key));
  const undocumented = [...referencedKeys(root)].filter(key => !known.has(key));
  if (undocumented.length) throw new Error(`Document new environment keys in environment-catalog.cjs: ${undocumented.join(', ')}`);
  const localPath = path.join(root, '.env.local'), examplePath = path.join(root, '.env.example');
  const before = fs.existsSync(localPath) ? fs.readFileSync(localPath, 'utf8') : '';
  const parsed = dotenv.parse(before), missing = entries.filter(entry => !Object.hasOwn(parsed, entry.key));
  const example = renderExample();
  const exampleCurrent = fs.existsSync(examplePath) && fs.readFileSync(examplePath, 'utf8').replace(/\r\n/g, '\n') === example;
  if (write) {
    if (missing.length) {
      // Append only. In particular, retain an explicitly enabled flag and every existing secret byte.
      const current = fs.existsSync(localPath) ? fs.readFileSync(localPath, 'utf8') : '';
      if (current !== before) throw new Error('The local env file changed during sync; retry without replacing it.');
      const addition = `${before && !before.endsWith('\n') ? '\n' : ''}\n# Added by env:sync; configure only after the rollout prerequisites are met.\n`
        + missing.map(entry => `${entry.key}=${entry.value}`).join('\n') + '\n';
      fs.appendFileSync(localPath, addition, { mode: 0o600 });
    }
    if (!exampleCurrent) fs.writeFileSync(examplePath, example);
  }
  return { documentedKeys: entries.length, referencedKeys: referencedKeys(root).size, addedLocalKeys: write ? missing.length : 0,
    missingLocalKeys: write || !fs.existsSync(localPath) ? 0 : missing.length, exampleCurrent: write || exampleCurrent };
}
module.exports = { syncEnvironment, referencedKeys };
if (require.main === module) {
  try {
    if (process.argv.some(arg => !['--write', '--check'].includes(arg) && arg !== process.argv[0] && arg !== process.argv[1])) throw new Error('Use --write or --check.');
    const result = syncEnvironment(path.resolve(__dirname, '..'), process.argv.includes('--write'));
    console.log(JSON.stringify(result)); // Counts only; never print values or env-file contents.
    if (!result.exampleCurrent || result.missingLocalKeys) process.exitCode = 1;
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
