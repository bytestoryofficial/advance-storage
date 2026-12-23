import { readFileSync } from 'node:fs';

import {
  dumpCasesFileSchema,
  itemKindOverridesSchema,
  itemRarityOverridesSchema,
  pageCasesFileSchema,
  seedFileSchema,
  vanillaNamesSchema,
  type IDumpCase,
  type ISeedFile,
  type TItemKindOverrides,
  type TItemRarityOverrides,
  type TPageCases,
  type TVanillaNames,
} from './contract';

export interface IDumpCasesConfig {
  cases: IParsedDumpCase[];
  /** Collection slugs to remove (pack sets that aren't cases of their own). */
  retiredCollections: string[];
  /** When non-empty, the only collection slugs that may exist. */
  visibleCollections: string[];
}
import { parseDump } from './dumps/parse-dump';
import type { IParsedDumpCase } from './steps/seed-dump-cases';

/**
 * Reads the catalog seed from disk and validates its shape.
 *
 * Validation happens before any database work, so a broken file
 * fails fast with a precise Zod error instead of half-written data.
 *
 * @param fileUrl - Location of `advance-storage.seed.json`.
 * @returns The parsed, type-safe seed.
 * @throws {z.ZodError} If the file does not match {@link seedFileSchema}.
 */
export function loadSeedFile(fileUrl: URL): ISeedFile {
  const raw: unknown = JSON.parse(readFileSync(fileUrl, 'utf8'));
  return seedFileSchema.parse(raw);
}

/**
 * Reads `dump-cases.json`: parses each case's `/give` dump file and returns the
 * retired and visible collection slugs.
 *
 * @param fileUrl - Location of `dump-cases.json`.
 * @param dirUrl - Folder the cases' `file` paths are relative to.
 * @throws {z.ZodError} If the case list is malformed.
 * @throws {Error} If a dump line can't be parsed (the message names the file and line).
 */
export function loadDumpCases(fileUrl: URL, dirUrl: URL): IDumpCasesConfig {
  const { cases, retiredCollections, visibleCollections } = dumpCasesFileSchema.parse(
    JSON.parse(readFileSync(fileUrl, 'utf8')),
  );

  const parsed: IParsedDumpCase[] = cases.map((dumpCase: IDumpCase): IParsedDumpCase => {
    const text: string = readFileSync(new URL(dumpCase.file, dirUrl), 'utf8');

    try {
      return { ...dumpCase, items: parseDump(text) };
    } catch (error: unknown) {
      const reason: string = error instanceof Error ? error.message : String(error);

      throw new Error(`${dumpCase.file}: ${reason}`, { cause: error });
    }
  });

  return { cases: parsed, retiredCollections, visibleCollections };
}

/**
 * Reads the Russian names of vanilla items (fallback for dump items without a custom name).
 *
 * @throws {z.ZodError} If the file is malformed.
 */
export function loadVanillaNames(fileUrl: URL): TVanillaNames {
  return vanillaNamesSchema.parse(JSON.parse(readFileSync(fileUrl, 'utf8')));
}

/**
 * Reads the hand-picked item kinds (overrides for items no rule can classify).
 *
 * @throws {z.ZodError} If the file is malformed or names an unknown kind.
 */
export function loadItemKindOverrides(fileUrl: URL): TItemKindOverrides {
  return itemKindOverridesSchema.parse(JSON.parse(readFileSync(fileUrl, 'utf8')));
}

/**
 * Reads the hand-picked rarities (overrides for the lore's rarity line).
 *
 * @throws {z.ZodError} If the file is malformed or names an unknown rarity.
 */
export function loadItemRarityOverrides(fileUrl: URL): TItemRarityOverrides {
  return itemRarityOverridesSchema.parse(JSON.parse(readFileSync(fileUrl, 'utf8')));
}

/**
 * Reads the page lists of pack-set cases.
 *
 * @throws {z.ZodError} If the file is malformed.
 */
export function loadPageCases(fileUrl: URL): TPageCases {
  return pageCasesFileSchema.parse(JSON.parse(readFileSync(fileUrl, 'utf8')));
}
