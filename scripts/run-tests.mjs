import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const scripts = new URL('./', import.meta.url);
const root = fileURLToPath(new URL('../', scripts));
const checks = readdirSync(scripts)
  .filter(name => /^(?:test-|verify-|audit-question-bank\.mjs$)/.test(name) && name.endsWith('.mjs'))
  .sort();

for (const name of checks) {
  console.log(`\n▶ ${name}`);
  const result = spawnSync(process.execPath, [fileURLToPath(new URL(name, scripts))], {
    cwd: root, stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(`\n全部 ${checks.length} 支驗證通過。`);
