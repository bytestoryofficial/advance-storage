import type { TNameStyle } from '@advance-storage/shared/schemas/item-name';
import type {
  TItemEnchantment,
  TItemLore,
  TItemLoreLines,
} from '@advance-storage/shared/schemas/item-lore';

import type { TItemKind, TItemRarity } from '../contract';
import { normalizeName } from '../dumps/parse-dump';
import type { TTx } from '../types';

// ============================================ TYPES ============================================

/** Which existing items a name may match when nothing more stable identifies the item. */
export type TNameMatch = 'nameOnly' | 'none';

/** An item from a dump, before it's matched to a row. */
export interface ICatalogItemInput {
  /** Stable alias that identifies this item on every re-seed (`ei:…`, `crate:…`). */
  ref: string;
  eiId: string | null;
  nameRu: string;
  /** The name's in-game colours. `null` keeps the current style. */
  nameStyle: TNameStyle | null;
  /** `null` keeps the current kind (new items get `other`). */
  kind: TItemKind | null;
  /** `null` keeps the current rarity (new items get `unknown`). */
  rarity: TItemRarity | null;
  /** The vanilla item it's built on (`minecraft:grass_block`): the fallback icon. `null` keeps it. */
  baseItem: string | null;
  /** Story, abilities, effects and tip. `null` keeps the current lore. */
  lore: TItemLore | null;
  /** The coloured lore lines for the tooltip. `null` keeps them. */
  loreLines: TItemLoreLines | null;
  /** `null` keeps the current enchantments. */
  enchantments: TItemEnchantment[] | null;
  /** More aliases for the same item, e.g. its pack model (`elypack:x`), used to link the icon. */
  aliases: string[];
  nameMatch: TNameMatch;
}

interface IItemRow {
  id: string;
  eiId: string | null;
  nameRu: string | null;
}

// ============================================ CONSTANTS ============================================

const ITEM_SELECT = { id: true, eiId: true, nameRu: true } as const;

/** A model key that belongs to a Nexo item; the id is the last segment (`nexo:nexo_tools/forest_axe`). */
const NEXO_MODEL: RegExp = /^nexo:(?:.*\/)?([^/]+)$/;

// ============================================ MATCHING ============================================

/** The single item whose normalized name equals `nameRu`, or `null` if none or several do. */
const findByName = async (tx: TTx, nameRu: string, scope: TNameMatch): Promise<string | null> => {
  if (scope === 'none') return null;

  const name: string = normalizeName(nameRu);
  const rows: { id: string }[] = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM item
    WHERE lower(translate(name_ru, 'Ёё', 'Ее')) = ${name}
      AND nexo_id IS NULL AND ei_id IS NULL
    LIMIT 2`;

  const [only] = rows;

  return rows.length === 1 && only ? only.id : null;
};

/**
 * Finds the row for an input, most stable key first:
 * its `ref` alias -> `eiId` -> Nexo id from a `nexo:` model alias -> name (by `nameMatch`).
 */
const findItem = async (tx: TTx, input: ICatalogItemInput): Promise<IItemRow | null> => {
  const byAlias = await tx.itemAlias.findUnique({
    where: { alias: input.ref },
    select: { item: { select: ITEM_SELECT } },
  });

  if (byAlias) return byAlias.item;

  if (input.eiId) {
    const byEiId: IItemRow | null = await tx.item.findUnique({
      where: { eiId: input.eiId },
      select: ITEM_SELECT,
    });

    if (byEiId) return byEiId;
  }

  for (const alias of input.aliases) {
    if (NEXO_MODEL.test(alias)) continue;

    const byOtherAlias = await tx.itemAlias.findUnique({
      where: { alias },
      select: { item: { select: ITEM_SELECT } },
    });

    if (byOtherAlias) return byOtherAlias.item;
  }

  for (const alias of input.aliases) {
    const nexoId: string | undefined = NEXO_MODEL.exec(alias)?.[1];

    if (!nexoId) continue;

    const byNexoId: IItemRow | null = await tx.item.findUnique({
      where: { nexoId },
      select: ITEM_SELECT,
    });

    if (byNexoId) return byNexoId;
  }

  const byName: string | null = await findByName(tx, input.nameRu, input.nameMatch);

  return byName ? tx.item.findUnique({ where: { id: byName }, select: ITEM_SELECT }) : null;
};

// ============================================ PUBLIC API ============================================

/**
 * Creates or updates one catalog item and points its aliases at it.
 *
 * - Matching order is in {@link findItem}, so a re-seed always lands on the same row.
 * - `eiId` only fills an empty field.
 * - `nameRu` only fills an empty field too, unless the dump has the name's colours: then the
 *   in-game name replaces it, since the colours are drawn over exactly that text.
 * - `nameStyle`, `kind`, `rarity`, `baseItem`, `lore`, `loreLines` and `enchantments` are overwritten
 *   when given: the dump is the source of truth.
 * - Aliases that point at another item are moved to this one.
 *
 * Must run inside a transaction.
 *
 * @returns The item `id`.
 */
export const upsertCatalogItem = async (tx: TTx, input: ICatalogItemInput): Promise<string> => {
  const existing: IItemRow | null = await findItem(tx, input);
  const nameRu: string | null = input.nameRu || null;

  const itemId: string = existing
    ? (
        await tx.item.update({
          where: { id: existing.id },
          data: {
            eiId: existing.eiId ?? input.eiId,
            ...(input.nameStyle
              ? { nameRu, nameStyle: input.nameStyle }
              : { nameRu: existing.nameRu ?? nameRu }),
            ...(input.kind ? { kind: input.kind } : {}),
            ...(input.rarity ? { rarity: input.rarity } : {}),
            ...(input.baseItem ? { baseItem: input.baseItem } : {}),
            ...(input.lore ? { lore: input.lore } : {}),
            ...(input.loreLines ? { loreLines: input.loreLines } : {}),
            ...(input.enchantments ? { enchantments: input.enchantments } : {}),
          },
          select: { id: true },
        })
      ).id
    : (
        await tx.item.create({
          data: {
            eiId: input.eiId,
            nameRu,
            nameStyle: input.nameStyle ?? undefined,
            kind: input.kind ?? 'other',
            rarity: input.rarity ?? 'unknown',
            baseItem: input.baseItem,
            lore: input.lore ?? undefined,
            loreLines: input.loreLines ?? undefined,
            enchantments: input.enchantments ?? undefined,
          },
          select: { id: true },
        })
      ).id;

  const aliases: string[] = [...new Set([input.ref, ...input.aliases])].filter(
    (alias: string): boolean => !NEXO_MODEL.test(alias),
  );

  await tx.$executeRaw`
    INSERT INTO item_alias (alias, item_id)
    SELECT unnest(${aliases}::text[]), ${itemId}::uuid
    ON CONFLICT (alias) DO UPDATE SET item_id = EXCLUDED.item_id
    WHERE item_alias.item_id IS DISTINCT FROM EXCLUDED.item_id
  `;

  return itemId;
};
