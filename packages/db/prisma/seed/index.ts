import { prisma } from '../../src/client.js';

import type { ILegacyItem, IPackItem, ISeedCase, ISeedFile, TPageCases } from './contract';
import {
  loadDumpCases,
  loadItemKindOverrides,
  loadItemRarityOverrides,
  loadPageCases,
  loadSeedFile,
  loadVanillaNames,
  type IDumpCasesConfig,
} from './load-seed-file';
import {
  DUMP_CASES_FILE_URL,
  DUMPS_DIR_URL,
  ITEM_KINDS_FILE_URL,
  ITEM_RARITIES_FILE_URL,
  PAGE_CASES_FILE_URL,
  SEED_FILE_URL,
  VANILLA_NAMES_FILE_URL,
} from './slugs';

import {
  dedupeByAlias,
  upsertLegacyItems,
  type ILegacyUpsertResult,
} from './steps/upsert-legacy-items';
import { seedDumpCases, type IDumpCasesResult } from './steps/seed-dump-cases';
import { upsertCollection } from './steps/upsert-collections';
import { upsertPackItems } from './steps/upsert-pack-items';

import type { TTx } from './types';
import { applyRarityOverrides } from './steps/apply-rarity-overrides.js';

// ========================================== CONSTANT ===================================================

const TRANSACTION_TIMEOUT = 60_000;

// ========================================== VARS ===================================================

const seed: ISeedFile = loadSeedFile(SEED_FILE_URL);
const pageCases: TPageCases = loadPageCases(PAGE_CASES_FILE_URL);

/** Every name the page file gives, by nexo id. */
const pageNames: ReadonlyMap<string, string> = new Map(
  Object.values(pageCases).flatMap((pageCase): [string, string][] =>
    Object.entries(pageCase.names),
  ),
);

/** Names from the page file fill in the ones the pack couldn't give. */
const packItems: IPackItem[] = [
  ...seed.cases.flatMap((seedCase: ISeedCase): IPackItem[] => seedCase.items),
  ...seed.nonCaseItems,
].map((item: IPackItem): IPackItem => ({
  ...item,
  nameRu: item.nameRu || (pageNames.get(item.nexoId) ?? ''),
}));

const legacyItems: ILegacyItem[] = dedupeByAlias(seed.legacyItems);
const {
  cases: allDumpCases,
  retiredCollections,
  visibleCollections,
}: IDumpCasesConfig = loadDumpCases(DUMP_CASES_FILE_URL, DUMPS_DIR_URL);
const retired: ReadonlySet<string> = new Set(retiredCollections);
const visible: ReadonlySet<string> = new Set(visibleCollections);

/** Whether a collection should exist: not retired, and on the keep-list if there is one. */
const isShown = (slug: string): boolean =>
  !retired.has(slug) && (visible.size === 0 || visible.has(slug));

const dumpCases = allDumpCases.filter((dumpCase) => isShown(dumpCase.slug));
const vanillaNames = loadVanillaNames(VANILLA_NAMES_FILE_URL);
const itemKindOverrides = loadItemKindOverrides(ITEM_KINDS_FILE_URL);
const itemRarityOverrides = loadItemRarityOverrides(ITEM_RARITIES_FILE_URL);

const startedAt: number = performance.now();

// ========================================== HELPERS ===================================================

/**
 * A pack set narrowed to the case's real contents, in page order.
 * A set without a page list keeps all its models, as before.
 *
 * @throws If the page list names a model that isn't in the set (a typo would drop it silently).
 */
const toCase = (seedCase: ISeedCase): ISeedCase => {
  const pageCase = pageCases[seedCase.slug];

  if (!pageCase) return seedCase;

  const byNexoId: ReadonlyMap<string, IPackItem> = new Map(
    seedCase.items.map((item: IPackItem): [string, IPackItem] => [item.nexoId, item]),
  );

  const items: IPackItem[] = pageCase.items.map((nexoId: string): IPackItem => {
    const item: IPackItem | undefined = byNexoId.get(nexoId);

    if (!item) throw new Error(`page-cases.json: ${nexoId} is not in pack set ${seedCase.slug}`);

    return item;
  });

  return { ...seedCase, items };
};

// ========================================== TRANSACTION API ===================================================

/**
 * Seeds the catalog from the seed JSON. Idempotent: safe to run again,
 * every step is an upsert. All writes happen in one transaction.
 */

try {
  const { legacy, extra } = await prisma.$transaction(
    async (tx: TTx): Promise<{ legacy: ILegacyUpsertResult; extra: IDumpCasesResult }> => {
      // Every model becomes an item, even ones outside a case's page list: icons and aliases need them
      const itemIds: Map<string, string> = await upsertPackItems(tx, packItems);

      // Sequential on purpose: an interactive transaction has one connection
      // Hidden and retired pack sets keep their items (upserted above) but get no collection
      for (const seedCase of seed.cases) {
        if (isShown(seedCase.slug)) await upsertCollection(tx, toCase(seedCase), itemIds);
      }

      await tx.collection.deleteMany({
        where:
          visible.size > 0
            ? { OR: [{ slug: { in: [...retired] } }, { slug: { notIn: [...visible] } }] }
            : { slug: { in: [...retired] } },
      });

      const legacy: ILegacyUpsertResult = await upsertLegacyItems(tx, legacyItems);
      const extra: IDumpCasesResult = await seedDumpCases(
        tx,
        dumpCases,
        vanillaNames,
        itemKindOverrides,
      );
      await applyRarityOverrides(tx, itemRarityOverrides);

      return { legacy, extra };
    },
    { timeout: TRANSACTION_TIMEOUT },
  );

  const [collections, items, aliases]: [number, number, number] = await prisma.$transaction([
    prisma.collection.count(),
    prisma.item.count(),
    prisma.itemAlias.count(),
  ]);

  const ms: number = Math.round(performance.now() - startedAt);

  console.log(
    `Seeded in ${ms} ms: ${collections} collections, ${items} items, ${aliases} aliases ` +
      `(legacy: ${legacy.created} created, ${legacy.updated} updated)`,
  );
  console.log(
    `Dump cases: ${extra.cases}, ${extra.slots} slots, ${extra.pruned} orphan items removed`,
  );
} catch (error: unknown) {
  console.error('Seed failed, transaction rolled back: ', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
