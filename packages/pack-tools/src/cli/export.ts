import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

import { z } from 'zod';

import { createPackFiles, layerPackFiles, readZip, type IPackFiles } from '../libs/pack-files';
import { resolvePack, type IPackEntry } from '../libs/resolve-pack';
import { resolveVanillaItems } from '../libs/resolve-vanilla';

import { exportPack } from '../export/export-pack';

// ============================================ CONSTANTS ============================================

/** pnpm/npm set this to the directory the command was run FROM. */
const INIT_CWD_ENV: string = 'INIT_CWD';

/** Files written at once: well below the usual open-file limit (often 1024). */
const WRITE_BATCH_SIZE: number = 64;

/** How many failures / warnings to list; the rest are counted. */
const LIST_LIMIT: number = 10;

/** The folder for written files */
const OUT_PATH: string = 'storage/pack';

/** The vanilla client jar (`.minecraft/versions/<v>/<v>.jar`), when not passed as `--vanilla=`. */
const CLIENT_JAR_ENV: string = 'MINECRAFT_CLIENT_JAR';

const VANILLA_FLAG: string = '--vanilla=';

/** Vanilla items exported as fallback icons: the base items of catalog items with no custom model. */
const VANILLA_ITEMS_URL: URL = new URL('../../vanilla-items.json', import.meta.url);

// ============================================ ARGV ============================================

const args: string[] = process.argv.slice(2);
const strict: boolean = args.includes('--strict');
const [zipArg, outArg = OUT_PATH] = args.filter((arg: string) => !arg.startsWith('--'));
const vanillaArg: string | undefined =
  args.find((arg: string) => arg.startsWith(VANILLA_FLAG))?.slice(VANILLA_FLAG.length) ||
  process.env[CLIENT_JAR_ENV] ||
  undefined;

if (!zipArg) {
  console.error(
    'Usage: pnpm --filter @advance-storage/pack-tools export <pack.zip> [outDir] [--vanilla=<client.jar>] [--strict]',
  );
  process.exit(1);
}

const baseDir: string = process.env[INIT_CWD_ENV] ?? process.cwd();
const zipBytes: Uint8Array = new Uint8Array(await readFile(resolve(baseDir, zipArg)));
const packHash: string = createHash('sha256').update(zipBytes).digest('hex');

// ============================================ RUNNING PIPELINE ============================================

const packFiles: IPackFiles = createPackFiles(readZip(zipBytes));

// Without the client, vanilla items are skipped and pack models with vanilla parents may fail
const files: IPackFiles = vanillaArg
  ? layerPackFiles(
      packFiles,
      createPackFiles(readZip(new Uint8Array(await readFile(resolve(baseDir, vanillaArg))))),
    )
  : packFiles;

const vanillaItems: string[] = vanillaArg
  ? z.array(z.string().min(1)).parse(JSON.parse(await readFile(VANILLA_ITEMS_URL, 'utf8')))
  : [];

const entries: IPackEntry[] = [...resolvePack(files), ...resolveVanillaItems(files, vanillaItems)];
const result = exportPack(files, entries, packHash);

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
console.log(
  vanillaArg
    ? `Vanilla:  ${vanillaItems.length} items from ${vanillaArg}`
    : 'Vanilla:  skipped (no client jar)',
);
console.log(`Files:    ${result.files.size}`);
printList('Failures', result.failures);
printList('Warnings', result.warnings);
console.log(`Written to ${outDir}`);

if (strict && result.failures.length > 0) {
  process.exitCode = 2;
}
