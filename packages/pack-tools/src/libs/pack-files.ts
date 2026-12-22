import { unzipSync, type UnzipFileInfo } from 'fflate';
import { z } from 'zod';

import { PackError } from './errors';

// ============================================ TYPES ============================================

export interface IPackFiles {
  read: (path: string) => Uint8Array | undefined;
  list: (prefix: string) => string[];
}

const packMetaSchema = z.looseObject({
  overlays: z
    .looseObject({ entries: z.array(z.looseObject({ directory: z.string() })) })
    .optional(),
});

// ============================================ CONSTANTS ============================================

const MAX_ENTRIES: number = 50_000;
const MAX_TOTAL_BYTES: number = 512 * 1024 * 1024;
const USEFUL_FILE: RegExp = /\.(json|png|mcmeta)$/;

// ============================================ FUNCTIONS ============================================

/**
 * Unzips only the files we use, with limits against zip bombs: a 10 MB archive
 * can declare gigabytes of content, so the declared sizes are checked before decompressing.
 */
export const readZip = (zip: Uint8Array): Map<string, Uint8Array> => {
  let entries: number = 0;
  let totalBytes: number = 0;

  const files = unzipSync(zip, {
    filter: (file: UnzipFileInfo): boolean => {
      if (file.name.endsWith('/') || !USEFUL_FILE.test(file.name)) return false;

      entries += 1;
      totalBytes += file.originalSize;

      if (entries > MAX_ENTRIES || totalBytes > MAX_TOTAL_BYTES)
        throw new PackError('The pack is larger than allowed');

      return true;
    },
  });

  return new Map(Object.entries(files));
};

const decoder: TextDecoder = new TextDecoder();

/** Parses and validates a JSON file; `undefined` when the file doesn't exist. */
export const readJson = <T>(
  files: IPackFiles,
  path: string,
  schema: z.ZodType<T>,
): T | undefined => {
  const bytes: Uint8Array | undefined = files.read(path);

  if (!bytes) return undefined;

  let raw: unknown;

  try {
    raw = JSON.parse(decoder.decode(bytes));
  } catch {
    throw new PackError(`Invalid JSON: ${path}`);
  }

  const result = schema.safeParse(raw);

  if (!result.success)
    throw new PackError(`Unexpected format in ${path}: ${z.prettifyError(result.error)}`);

  return result.data;
};

/**
 * Merges the root `assets/` with the overlay folders listed in `pack.mcmeta`.
 * Overlays are applied in their listed order, each on top of the previous one,
 * so the result is what the newest client sees.
 */
export const createPackFiles = (entries: ReadonlyMap<string, Uint8Array>): IPackFiles => {
  const rootView: IPackFiles = {
    read: (path: string) => entries.get(path),
    list: () => [],
  };
  const meta = readJson(rootView, 'pack.mcmeta', packMetaSchema);
  const overlayDirs: string[] = meta?.overlays?.entries.map((entry) => entry.directory) ?? [];

  const merged = new Map<string, Uint8Array>();

  for (const [path, bytes] of entries) {
    if (path.startsWith('assets/')) merged.set(path, bytes);
  }

  for (const dir of overlayDirs) {
    const prefix: string = `${dir}/`;

    for (const [path, bytes] of entries) {
      if (path.startsWith(`${prefix}assets/`)) merged.set(path.slice(prefix.length), bytes);
    }
  }

  return {
    read: (path: string) => merged.get(path),
    list: (prefix: string) => [...merged.keys()].filter((path: string) => path.startsWith(prefix)),
  };
};

/**
 * Stacks two file views: `top` wins, `base` fills the gaps.
 * Used to put the server pack over the vanilla client, so models and textures
 * the pack doesn't ship (e.g. `minecraft:block/cube_all`, `item/purple_candle`) still resolve.
 */
export const layerPackFiles = (top: IPackFiles, base: IPackFiles): IPackFiles => ({
  read: (path: string) => top.read(path) ?? base.read(path),
  list: (prefix: string) => [...new Set([...top.list(prefix), ...base.list(prefix)])],
});
