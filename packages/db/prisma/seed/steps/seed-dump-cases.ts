import type {
  IDumpCase,
  TItemKindOverrides,
  TItemRarityOverrides,
  TVanillaNames,
} from '../contract';
import type { IDumpItem } from '../dumps/parse-dump';
import type { TTx } from '../types';

import { syncCollection, type ISlotInput } from './sync-collection';
import { upsertCatalogItem } from './upsert-catalog-item';

// ============================================ TYPES ============================================

/** A dumped case with its file already parsed. */
export interface IParsedDumpCase extends IDumpCase {
  items: IDumpItem[];
}

export interface IDumpCasesResult {
  cases: number;
  slots: number;
  pruned: number;
}

// ============================================ CONSTANTS ============================================

const DUMP_EDITION_NO: number = 1;

// ============================================ HELPERS ============================================

/**
 * Deletes items nothing can identify or use: no Nexo id, no EI id, no alias,
 * in no case and in nobody's inventory. They're left behind when a dump item takes over
 * the only alias of an older row; the dump's item is the one that stays.
 */
const pruneOrphanItems = (tx: TTx): Promise<number> => tx.$executeRaw`
  DELETE FROM item AS i
  WHERE i.nexo_id IS NULL
    AND i.ei_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM item_alias a WHERE a.item_id = i.id)
    AND NOT EXISTS (SELECT 1 FROM edition_item e WHERE e.item_id = i.id)
    AND NOT EXISTS (SELECT 1 FROM inventory_item v WHERE v.item_id = i.id)
`;

/**
 * Partial dumps: updates the case's items in place and adds items that aren't listed yet
 * at the end. Never removes anything: the rest of the list comes from `page-cases.json`.
 *
 * @throws If the case has no edition yet (it must be a shown pack set in `page-cases.json`).
 */
const mergeIntoCase = async (
  tx: TTx,
  dumpCase: IParsedDumpCase,
  caseSlots: ISlotInput[],
): Promise<number> => {
  const edition = await tx.collectionEdition.findFirst({
    where: { editionNo: DUMP_EDITION_NO, collection: { slug: dumpCase.slug } },
    select: { id: true, items: { select: { itemId: true, slotOrder: true } } },
  });

  if (!edition) throw new Error(`${dumpCase.file}: case ${dumpCase.slug} doesn't exist yet`);

  const listed: Set<string> = new Set(edition.items.map((row) => row.itemId));
  let nextSlot: number = Math.max(0, ...edition.items.map((row) => row.slotOrder)) + 1;

  for (const slot of caseSlots) {
    if (listed.has(slot.itemId)) {
      if (slot.dropChanceBp !== null) {
        await tx.editionItem.updateMany({
          where: { editionId: edition.id, itemId: slot.itemId },
          data: { dropChanceBp: slot.dropChanceBp },
        });
      }

      continue;
    }

    await tx.editionItem.create({
      data: {
        editionId: edition.id,
        itemId: slot.itemId,
        slotOrder: nextSlot,
        dropChanceBp: slot.dropChanceBp,
      },
    });

    listed.add(slot.itemId);
    nextSlot += 1;
  }

  return listed.size;
};

// ============================================ PUBLIC API ============================================

/**
 * Seeds the cases the resource-pack seed can't see, from in-game `/give` dumps:
 * real EI ids, rarity, chances and models.
 *
 * Items match by alias / EI id / Nexo model, else by name among name-only items.
 * An item without a custom name (a plain vanilla drop) gets its name from `vanillaNames`.
 *
 * Must run inside a transaction, after the pack and legacy items exist.
 */
export const seedDumpCases = async (
  tx: TTx,
  dumpCases: IParsedDumpCase[],
  vanillaNames: TVanillaNames,
  kindOverrides: TItemKindOverrides,
  rarityOverrides: TItemRarityOverrides,
): Promise<IDumpCasesResult> => {
  let slots: number = 0;

  for (const dumpCase of dumpCases) {
    const caseSlots: ISlotInput[] = [];

    for (const item of dumpCase.items) {
      const itemId: string = await upsertCatalogItem(tx, {
        ref: item.ref,
        eiId: item.eiId,
        nameRu: item.nameRu || (vanillaNames[item.baseItem] ?? ''),
        nameStyle: item.nameStyle,
        kind: kindOverrides[item.ref] ?? (item.kind === 'other' ? null : item.kind),
        rarity: rarityOverrides[item.ref] ?? item.rarity,
        baseItem: item.baseItem,
        aliases: item.model ? [item.model] : [],
        nameMatch: 'nameOnly',
      });

      caseSlots.push({ itemId, dropChanceBp: item.dropChanceBp });
    }

    if (dumpCase.partial) {
      slots += await mergeIntoCase(tx, dumpCase, caseSlots);
      continue;
    }

    slots += await syncCollection(
      tx,
      {
        slug: dumpCase.slug,
        nameRu: dumpCase.nameRu,
        kind: dumpCase.kind,
        editionNo: DUMP_EDITION_NO,
        status: 'active',
      },
      caseSlots,
    );
  }

  return { cases: dumpCases.length, slots, pruned: await pruneOrphanItems(tx) };
};
