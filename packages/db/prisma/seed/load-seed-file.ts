import { readFileSync } from 'node:fs';

import { dumpCasesFileSchema, seedFileSchema, type IDumpCase, type ISeedFile } from './contract';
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
 * Reads `dump-cases.json` and parses each case's `/give` dump file.
 *
 * @param fileUrl - Location of `dump-cases.json`.
 * @param dirUrl - Folder the cases' `file` paths are relative to.
 * @throws {z.ZodError} If the case list is malformed.
 * @throws {Error} If a dump line can't be parsed (the message names the file and line).
 */
export function loadDumpCases(fileUrl: URL, dirUrl: URL): IParsedDumpCase[] {
  const { cases } = dumpCasesFileSchema.parse(JSON.parse(readFileSync(fileUrl, 'utf8')));

  return cases.map((dumpCase: IDumpCase): IParsedDumpCase => {
    const text: string = readFileSync(new URL(dumpCase.file, dirUrl), 'utf8');

    try {
      return { ...dumpCase, items: parseDump(text) };
    } catch (error: unknown) {
      const reason: string = error instanceof Error ? error.message : String(error);

      throw new Error(`${dumpCase.file}: ${reason}`);
    }
  });
}
