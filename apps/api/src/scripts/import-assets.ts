import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { z } from 'zod';

import { manifestSchema, type TManifest } from '@advance-storage/pack-tools/manifest';
import { prisma } from '@advance-storage/db';

import type { IAssetImportResult } from '../modules/assets/assets.types';
import { importAssets } from '../modules/assets/assets.import';

import { AssetImportError } from '../lib/errors';

// ============================================ CONSTANTS ============================================

/** default url to manifest */
const STORAGE_MANIFEST_URL: string = 'storage/pack/manifest.json';

/** pnpm/npm set this to the directory the command was run FROM. */
const INIT_CWD_ENV: string = 'INIT_CWD';

// ============================================ VALIDATION ============================================

/**
 * Reads, parses and validates the manifest.
 * Validate: a missing file, broken JSON, JSON isn't a manifest
 * @param path – absolute path to manifest.json
 * @returns – validated by `zod` schema and parsed data
 */
const loadManifest = async (path: string): Promise<TManifest> => {
  let raw: unknown;

  try {
    const file: string = await readFile(path, 'utf8');
    raw = JSON.parse(file);
  } catch (error: unknown) {
    const isMissing: boolean = (error as NodeJS.ErrnoException).code === 'ENOENT';
    const reason: string = error instanceof Error ? error.message : String(error);

    console.error(
      isMissing
        ? `Manifest not found: ${path}. Run the export first.`
        : `Can't read ${path}: ${reason}`,
    );
    process.exit(1);
  }

  const parsed = manifestSchema.safeParse(raw);

  if (!parsed.success) {
    console.error(`Invalid manifest ${path}:\n${z.prettifyError(parsed.error)}`);
    process.exit(1);
  }

  return parsed.data;
};

// ============================================ ARGS ============================================

const [manifestArg = STORAGE_MANIFEST_URL] = process.argv.slice(2);
const baseDir: string = process.env[INIT_CWD_ENV] ?? process.cwd();
// get absolute path to manifest.json
const manifestPath: string = resolve(baseDir, manifestArg);

// ============================================ RUN & DISCONNECT ============================================

const manifest: TManifest = await loadManifest(manifestPath);

try {
  const result: IAssetImportResult = await importAssets(manifest);

  console.log(`Upserted: ${result.upserted}`);
  console.log(`Removed:  ${result.removed}`);
  console.log(`Linked:   ${result.linked}`);
  console.log(`Aliased:  ${result.linkedByAlias}`);
  console.log(`Vanilla:  ${result.linkedVanilla}`);
} catch (error: unknown) {
  if (!(error instanceof AssetImportError)) throw error;

  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
