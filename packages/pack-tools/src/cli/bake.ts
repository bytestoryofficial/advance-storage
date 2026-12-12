/**
 * Bakes icons for 3D models: renders every unique model bundle in a headless browser,
 * writes the PNGs next to the other exported files, and fills `icon` in the manifest.
 *
 * Order of the pipeline: export -> bake -> import. The export rebuilds the folder,
 * so it always has to be followed by a bake.
 */

/* eslint-disable no-console -- a CLI talks to the terminal */

import { readFile, rename, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { chromium } from 'playwright';

import { startBakeServer } from '../bake/bake-server';
import { manifestSchema, type TManifest } from '../export/manifest';
import { contentName } from '../helpers/hash';

// ============================================ CONSTANTS ============================================

/** pnpm/npm set this to the directory the command was run FROM. */
const INIT_CWD_ENV: string = 'INIT_CWD';

const PACK_PATH: string = 'storage/pack';

/** Print progress this often: a long CLI that prints nothing looks frozen. */
const PROGRESS_EVERY: number = 100;

/** How many failures to list; the rest are counted. */
const LIST_LIMIT: number = 10;

/**
 * Software WebGL (SwiftShader): works without a GPU and produces the same pixels on every
 * machine, so content hashes stay stable. "Unsafe" refers to untrusted websites; this browser
 * only ever opens our own localhost page.
 */
const BROWSER_ARGS: string[] = [
  '--use-gl=angle',
  '--use-angle=swiftshader-webgl',
  '--enable-unsafe-swiftshader',
];

// ============================================ MANIFEST ============================================

const [packArg = PACK_PATH] = process.argv.slice(2);
const packDir: string = resolve(process.env[INIT_CWD_ENV] ?? process.cwd(), packArg);
const filesDir: string = join(packDir, 'files');
const manifestPath: string = join(packDir, 'manifest.json');

// Validated even though we wrote it: the file sits on disk between two commands
const manifest: TManifest = manifestSchema.parse(JSON.parse(await readFile(manifestPath, 'utf8')));

// Identical models share one content-hashed bundle: each unique bundle is baked once
const modelFiles: string[] = [
  ...new Set(
    Object.values(manifest.items).flatMap((entry) =>
      entry.kind === '3d' && entry.model ? [entry.model] : [],
    ),
  ),
];

// ============================================ BAKE ============================================

const iconByModel = new Map<string, string>();
const failures: { model: string; reason: string }[] = [];

const server = await startBakeServer(filesDir);
const browser = await chromium.launch({ args: BROWSER_ARGS });

try {
  const page = await browser.newPage();

  page.on('pageerror', (error: Error) => console.error(`Page error: ${error.message}`));

  await page.goto(server.url);
  await page.waitForFunction(() => typeof window.bakeIcon === 'function');

  for (const [index, model] of modelFiles.entries()) {
    try {
      // Runs inside the browser; `model` is passed in because the function can't see CLI variables
      const base64: string = await page.evaluate((file: string) => window.bakeIcon(file), model);
      const png = new Uint8Array(Buffer.from(base64, 'base64'));
      const name: string = contentName(png, 'png');

      await writeFile(join(filesDir, name), png);
      iconByModel.set(model, name);
    } catch (error: unknown) {
      failures.push({ model, reason: error instanceof Error ? error.message : String(error) });
    }

    if ((index + 1) % PROGRESS_EVERY === 0) console.log(`  ${index + 1}/${modelFiles.length}`);
  }
} finally {
  await browser.close();
  await server.stop();
}

// ============================================ WRITE ============================================

// Every model failing means the environment is broken (usually WebGL), not the models
if (modelFiles.length > 0 && failures.length === modelFiles.length) {
  console.error(`All ${failures.length} bakes failed, manifest unchanged. First error:`);
  console.error(`  ${failures[0]?.reason}`);
  process.exit(1);
}

for (const entry of Object.values(manifest.items)) {
  if (entry.kind === '3d' && entry.model) entry.icon = iconByModel.get(entry.model) ?? null;
}

// Write next to the target, then rename: readers see the old manifest or the new one, never half
const tmpPath: string = `${manifestPath}.tmp`;

await writeFile(tmpPath, JSON.stringify(manifest, null, 2));
await rename(tmpPath, manifestPath);

// ============================================ CONSOLES ============================================

console.log(`Models:   ${modelFiles.length}`);
console.log(`Baked:    ${iconByModel.size}`);
console.log(`Failures: ${failures.length}`);

for (const { model, reason } of failures.slice(0, LIST_LIMIT)) console.log(`  ${model}: ${reason}`);

if (failures.length > LIST_LIMIT) console.log(`  …and ${failures.length - LIST_LIMIT} more`);
