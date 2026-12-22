import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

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

/** Item definitions in the client jar: every vanilla item is exported as a fallback icon. */
const VANILLA_ITEMS_PREFIX: string = 'assets/minecraft/items/';

/** A vanilla item's key (`minecraft:stick`); pack variants always carry `#cmd=`. */
const VANILLA_KEY: RegExp = /^minecraft:[^#]+$/;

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
const clientFiles: IPackFiles | null = vanillaArg
  ? createPackFiles(readZip(new Uint8Array(await readFile(resolve(baseDir, vanillaArg)))))
  : null;

// Without the client, vanilla items are skipped and pack models with vanilla parents may fail
const files: IPackFiles = clientFiles ? layerPackFiles(packFiles, clientFiles) : packFiles;

// Every vanilla item: any catalog item built on a plain vanilla item gets its icon this way
const vanillaItems: string[] = (clientFiles?.list(VANILLA_ITEMS_PREFIX) ?? [])
  .filter((path: string) => path.endsWith('.json'))
  .map((path: string) => path.slice(VANILLA_ITEMS_PREFIX.length, -'.json'.length));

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

// Vanilla items the game draws in code (shields, banners, heads…) can't be exported: counted, not listed
const packFailures = result.failures.filter((failure) => !VANILLA_KEY.test(failure.key));
const vanillaSkipped: number = result.failures.length - packFailures.length;

console.log(`Items:    ${Object.keys(result.manifest.items).length}`);
console.log(
  vanillaArg
    ? `Vanilla:  ${vanillaItems.length - vanillaSkipped} of ${vanillaItems.length} from ${vanillaArg}`
    : 'Vanilla:  skipped (no client jar)',
);
console.log(`Files:    ${result.files.size}`);
printList('Failures', packFailures);
printList('Warnings', result.warnings);
console.log(`Written to ${outDir}`);

if (strict && packFailures.length > 0) {
  process.exitCode = 2;
}
