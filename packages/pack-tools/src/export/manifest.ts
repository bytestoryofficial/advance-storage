import { z } from 'zod';

// ============================================ TYPES ============================================

export type Extension = 'png' | 'json';

// ============================================ CONSTANTS ============================================

const CONTENT_FILE_REGEX = '^[0-9a-f]{16}';
const PACK_HASH_REGEX = /^[0-9a-f]{64}$/;

// ============================================ SCHEMAS ============================================

/** A content-hashed file name from `contentName`: 16 lowercase hex chars plus the extension. */
const contentFile = (extension: Extension) =>
  z.string().regex(new RegExp(`${CONTENT_FILE_REGEX}\\.${extension}$`));

export const manifestEntrySchema = z.object({
  itemId: z.string().min(1),
  customModelData: z.number().int().nullable(),
  kind: z.enum(['flat', '3d']),
  icon: contentFile('png').nullable(),
  model: contentFile('json').nullable(),
  animated: z.boolean(),
});

/**
 * `z.record()` describes an object like -> `nexo:fairy_sword: {...}, ...}`
 */
export const manifestSchema = z.object({
  formatVersion: z.number().default(1),
  packHash: z.string().regex(PACK_HASH_REGEX),
  items: z.record(z.string().min(1), manifestEntrySchema),
});

/** Export types of schemas */
export type TManifestEntry = z.infer<typeof manifestEntrySchema>;
export type TManifest = z.infer<typeof manifestSchema>;
