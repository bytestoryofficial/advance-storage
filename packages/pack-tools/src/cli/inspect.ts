import { readFile } from 'node:fs/promises';

import { createPackFiles, readZip, resolvePack, type IPackEntry } from '../index';

const [zipPath] = process.argv.slice(2);

if (!zipPath) {
  console.error('Usage: pnpm --filter @advance-storage/pack-tools inspect <pack.zip>');
  process.exit(1);
}

const files = createPackFiles(readZip(new Uint8Array(await readFile(zipPath))));
const entries: IPackEntry[] = resolvePack(files);

const failed: IPackEntry[] = entries.filter((entry) => !entry.result.ok);

const count = (kind: 'flat' | '3d'): number =>
  entries.filter((entry) => entry.result.ok && entry.result.model.kind === kind).length;

console.log(`Items:   ${entries.length}`);
console.log(`Flat:    ${count('flat')}`);
console.log(`3D:      ${count('3d')}`);
console.log(`Legacy:  ${entries.filter((entry) => entry.customModelData !== null).length}`);
console.log(`Failed:  ${failed.length}`);

const byReason = new Map<string, string[]>();

for (const entry of failed) {
  if (entry.result.ok) continue;
  const keys: string[] = byReason.get(entry.result.reason) ?? [];
  keys.push(entry.key);
  byReason.set(entry.result.reason, keys);
}

for (const [reason, keys] of byReason) {
  console.log(
    `  ${reason} (${keys.length}): ${keys.slice(0, 3).join(', ')}${keys.length > 3 ? ', …' : ''}`,
  );
}
