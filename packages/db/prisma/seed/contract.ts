import { z } from 'zod';

// ============================== SCHEMAS ======================================
/**
 * Item kinds as stored in the seed file.
 * The values match the `ItemKind` enum in the Prisma schema one to one.
 */
export const itemKindSchema = z.enum([
  'weapon',
  'tool',
  'armor',
  'shield',
  'key',
  'voucher',
  'case_container',
  'cosmetic',
  'decor',
  'event_item',
  'trophy',
  'other',
]);

export const itemKindOverridesSchema = z.record(z.string().min(1), itemKindSchema);
export type TItemKindOverrides = z.infer<typeof itemKindOverridesSchema>;

/**
 * Model kinds as written by the pack extractor.
 * '3d' is also the database value of `ModelKind.three_d` (see `@map("3d")`).
 */
export const modelKindSchema = z.enum(['3d', 'flat', 'unknown']);

/** An item that exists in the resource pack and has a stable `nexoId`. */
export const packItemSchema = z.object({
  nexoId: z.string().min(1),
  nameRu: z.string(),
  kind: itemKindSchema,
  customModelData: z.array(z.string().min(1)),
  modelRef: z.string().nullable(),
  modelKind: modelKindSchema,
  animated: z.boolean(),
});

/** An old item that is reachable only through a `base_item#custom_model_data` alias. */
export const legacyItemSchema = z.object({
  alias: z.string().min(1),
  baseItem: z.string().min(1),
  modelRef: z.string().nullable(),
  modelKind: modelKindSchema,
  animated: z.boolean(),
});

/** One case (or set) from the pack, with its items in display order. */
export const seedCaseSchema = z.object({
  slug: z.string().min(1),
  nameRu: z.string(),
  items: z.array(packItemSchema),
});

/**
 * The whole `advance-storage.seed.json` file.
 * Unknown keys (e.g. `textures`, `part`) are stripped: the seed only takes what the schema stores.
 */
export const seedFileSchema = z.object({
  cases: z.array(seedCaseSchema),
  nonCaseItems: z.array(packItemSchema),
  legacyItems: z.array(legacyItemSchema),
});

/**
 * Item rarities, lowest to highest, as stored in the database (`ItemRarity`).
 * The server's Russian names are mapped to these in `dumps/parse-dump.ts`.
 */
export const itemRaritySchema = z.enum([
  'unknown',
  'common',
  'uncommon',
  'rare',
  'elite',
  'epic',
  'secret',
  'legendary',
  'prismatic',
]);

/**
 * `seed/item-rarities.json`: hand-picked rarities, keyed by a dump item's ref (`ei:<id>`).
 */
export const itemRarityOverridesSchema = z.record(
  z.string().regex(/^(ei|nexo):.+$/),
  itemRaritySchema,
);
export type TItemRarityOverrides = z.infer<typeof itemRarityOverridesSchema>;

/** Collection kinds and edition statuses, matching `CollectionKind` and `EditionStatus`. */
export const collectionKindSchema = z.enum(['case', 'set', 'event', 'other']);
export const editionStatusSchema = z.enum(['active', 'legacy']);

/** One case whose items come from an in-game `/give` dump (`seed/dumps/<file>`). */
export const dumpCaseSchema = z.object({
  slug: z.string().min(1),
  nameRu: z.string().min(1),
  kind: collectionKindSchema.default('case'),
  file: z.string().min(1),
  partial: z.boolean().default(false),
});

/**
 * `seed/dump-cases.json`: the list of dumped cases.
 * `retiredCollections`: pack sets that are not cases of their own (e.g. a set whose items a
 * dumped case already covers). Their collection is removed; their items stay in the catalog.
 * `visibleCollections`: when set, only these collections exist (cases parked for later are
 * removed until their slug is added back). Empty = every collection.
 */
export const dumpCasesFileSchema = z.object({
  cases: z.array(dumpCaseSchema),
  retiredCollections: z.array(z.string().min(1)).default([]),
  visibleCollections: z.array(z.string().min(1)).default([]),
});

/**
 * `seed/page-cases.json`: pack-set cases without a dump. `items` = the case's real contents in
 * the order of its page (the pack set also holds the key, the chest and unused models);
 * `names` = names for models the pack couldn't name. Key: the pack set's slug.
 */
export const pageCasesFileSchema = z.record(
  z.string().min(1),
  z.object({
    names: z.record(z.string().min(1), z.string().min(1)).default({}),
    items: z.array(z.string().min(1)).min(1),
  }),
);

export type TPageCases = z.infer<typeof pageCasesFileSchema>;

/**
 * `seed/vanilla-names.json`: Russian names for vanilla items that drop without a custom name
 * (the game translates their id, the dump only has the id). Key: `minecraft:<id>`.
 */
export const vanillaNamesSchema = z.record(
  z.string().regex(/^minecraft:[a-z0-9_./]+$/),
  z.string().min(1),
);

export type TItemKind = z.infer<typeof itemKindSchema>;
export type IPackItem = z.infer<typeof packItemSchema>;
export type ILegacyItem = z.infer<typeof legacyItemSchema>;
export type ISeedCase = z.infer<typeof seedCaseSchema>;
export type ISeedFile = z.infer<typeof seedFileSchema>;
export type TItemRarity = z.infer<typeof itemRaritySchema>;
export type TCollectionKind = z.infer<typeof collectionKindSchema>;
export type TEditionStatus = z.infer<typeof editionStatusSchema>;
export type IDumpCase = z.infer<typeof dumpCaseSchema>;
export type IDumpCasesFile = z.infer<typeof dumpCasesFileSchema>;
export type TVanillaNames = z.infer<typeof vanillaNamesSchema>;
