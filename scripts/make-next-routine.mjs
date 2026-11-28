// Regenera la cola completa (rutinas 1, 2 y 3). Uso: node scripts/make-next-routine.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const dir = path.dirname(fileURLToPath(import.meta.url));
for (const s of ['make-next-routine-1.mjs', 'make-next-routine-2.mjs', 'make-next-routine-3.mjs']) {
  const r = spawnSync(process.execPath, [path.join(dir, s)], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}