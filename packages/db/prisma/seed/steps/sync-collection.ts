import type { TCollectionKind, TEditionStatus } from '../contract';
import type { TTx } from '../types';

// ============================================ TYPES ============================================

export interface ICollectionInput {
  slug: string;
  nameRu: string;
  kind: TCollectionKind;
  editionNo: number;
  status: TEditionStatus;
}

export interface ISlotInput {
  itemId: string;
  /** Basis points (1% = 100); `null` keeps a chance entered earlier. */
  dropChanceBp: number | null;
}

// ============================================ PUBLIC API ============================================

/**
 * Upserts a collection edition and replaces its slots with `slots`, in order.
 *
 * - Existing collection or edition: kind, status and a set name are kept, so manual edits win;
 *   an empty name (pack cases have none) is filled from the input.
 * - A slot's chance from the input wins; without one, the previously stored chance is kept.
 * - The same item twice in one edition keeps only its first slot.
 *
 * Must run inside a transaction: delete + create must commit together.
 *
 * @returns How many slots the edition has now.
 */
export const syncCollection = async (
  tx: TTx,
  collection: ICollectionInput,
  slots: ISlotInput[],
): Promise<number> => {
  const seen: Set<string> = new Set();
  const uniqueSlots: ISlotInput[] = slots.filter((slot: ISlotInput): boolean => {
    if (seen.has(slot.itemId)) return false;

    seen.add(slot.itemId);
    return true;
  });

  const { id: collectionId } = await tx.collection.upsert({
    where: { slug: collection.slug },
    create: { slug: collection.slug, nameRu: collection.nameRu, kind: collection.kind },
    update: {},
    select: { id: true },
  });

  await tx.collection.updateMany({
    where: { id: collectionId, nameRu: null },
    data: { nameRu: collection.nameRu },
  });

  const { id: editionId } = await tx.collectionEdition.upsert({
    where: { collectionId_editionNo: { collectionId, editionNo: collection.editionNo } },
    create: { collectionId, editionNo: collection.editionNo, status: collection.status },
    update: {},
    select: { id: true },
  });

  const previous = await tx.editionItem.findMany({
    where: { editionId },
    select: { itemId: true, dropChanceBp: true },
  });

  const previousChance: Map<string, number | null> = new Map(
    previous.map((row): [string, number | null] => [row.itemId, row.dropChanceBp]),
  );

  await tx.editionItem.deleteMany({ where: { editionId } });

  await tx.editionItem.createMany({
    data: uniqueSlots.map((slot: ISlotInput, index: number) => ({
      editionId,
      itemId: slot.itemId,
      slotOrder: index + 1,
      dropChanceBp: slot.dropChanceBp ?? previousChance.get(slot.itemId) ?? null,
    })),
  });

  return uniqueSlots.length;
};
