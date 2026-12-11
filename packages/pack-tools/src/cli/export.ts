import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

import { createPackFiles, readZip } from '../libs/pack-files';
import { resolvePack } from '../libs/resolve-pack';

import { exportPack } from '../export/export-pack';

// ============================================ CONSTANTS ============================================

/** pnpm/npm set this to the directory the command was run FROM (`--filter` changes cwd). */
const INIT_CWD_ENV: string = 'INIT_CWD';

/** Files written at once: well below the usual open-file limit (often 1024). */
const WRITE_BATCH_SIZE: number = 64;

/** How many failures / warnings to list; the rest are counted. */
const LIST_LIMIT: number = 10;

/** The folder for written files */
const OUT_PATH: string = 'storage/pack';

// ============================================ ARGV ============================================

const args: string[] = process.argv.slice(2);
const strict: boolean = args.includes('--strict');
const [zipArg, outArg = OUT_PATH] = args.filter((arg: string) => !arg.startsWith('--'));

if (!zipArg) {
  console.error('Usage: pnpm --filter @advance-storage/pack-tools export <pack.zip> [outDir]');
  process.exit(1);
}

const baseDir: string = process.env[INIT_CWD_ENV] ?? process.cwd();
const zipBytes: Uint8Array = new Uint8Array(await readFile(resolve(baseDir, zipArg)));
const packHash: string = createHash('sha256').update(zipBytes).digest('hex');

// ============================================ RUNNING PIPELINE ============================================

const files = createPackFiles(readZip(zipBytes));
const result = exportPack(files, resolvePack(files), packHash);

// ============================================ WRITE ============================================

const outDir: string = resolve(baseDir, outArg);
const tmpDir: string = `${outDir}.tmp`;
const oldDir: string = `${outDir}.old`;
const filesDir: string = join(tmpDir, 'files');

await rm(tmpDir, { recursive: true, force: true });
await mkdir(filesDir, { recursive: true });

const fileEntries: [string, Uint8Array][] = [...result.files];

for (let start: number = 0; start < fileEntries.length; start += WRITE_BATCH_SIZE) {
  await Promise.all(
    fileEntries
      .slice(start, start + WRITE_BATCH_SIZE)
      .map(([name, bytes]) => writeFile(join(filesDir, name), bytes)),
  );
}

await writeFile(join(tmpDir, 'manifest.json'), JSON.stringify(result.manifest, null, 2));

// Swap: there's always a complete export at `outDir`, except during one atomic rename
await rm(oldDir, { recursive: true, force: true });
await rename(outDir, oldDir).catch((): void => {});
await rename(tmpDir, outDir);
await rm(oldDir, { recursive: true, force: true });

// ============================================ CONSOLES ============================================

const printList = (title: string, list: readonly { key: string; reason: string }[]): void => {
  console.log(`${title}: ${list.length}`);

  for (const { key, reason } of list.slice(0, LIST_LIMIT)) {
    console.log(`  ${key}: ${reason}`);
  }

  if (list.length > LIST_LIMIT) console.log(`  …and ${list.length - LIST_LIMIT} more`);
};

console.log(`Items:    ${Object.keys(result.manifest.items).length}`);
console.log(`Files:    ${result.files.size}`);
printList('Failures', result.failures);
printList('Warnings', result.warnings);
console.log(`Written to ${outDir}`);

if (strict && result.failures.length > 0) {
  process.exitCode = 2;
}
