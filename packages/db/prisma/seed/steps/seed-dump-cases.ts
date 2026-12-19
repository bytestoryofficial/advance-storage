import type { IDumpCase } from '../contract';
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
}

// ============================================ CONSTANTS ============================================

const DUMP_EDITION_NO: number = 1;

// ============================================ PUBLIC API ============================================

/**
 * Seeds the cases the resource-pack seed can't see, from in-game `/give` dumps:
 * real EI ids, rarity, chances and models.
 *
 * Items match by alias / EI id / Nexo model, else by name among name-only items.
 *
 * Must run inside a transaction, after the pack and legacy items exist.
 */
export const seedDumpCases = async (
  tx: TTx,
  dumpCases: IParsedDumpCase[],
): Promise<IDumpCasesResult> => {
  let slots: number = 0;

  for (const dumpCase of dumpCases) {
    const caseSlots: ISlotInput[] = [];

    for (const item of dumpCase.items) {
      const itemId: string = await upsertCatalogItem(tx, {
        ref: item.ref,
        eiId: item.eiId,
        nameRu: item.nameRu,
        kind: item.kind,
        rarity: item.rarity,
        baseItem: item.baseItem,
        aliases: item.model ? [item.model] : [],
        nameMatch: 'nameOnly',
      });

      caseSlots.push({ itemId, dropChanceBp: item.dropChanceBp });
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

  return { cases: dumpCases.length, slots };
};
