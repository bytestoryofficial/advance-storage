import { TItemDetails, TItemKind, TItemRarity } from '../items.types';

export const ITEM_PAGE_ENABLED: boolean = true;

export const ITEM_KIND_LABELS: Readonly<Record<TItemKind, string>> = {
  weapon: 'Weapon',
  tool: 'Tool',
  armor: 'Armor',
  shield: 'Shield',
  key: 'Key',
  voucher: 'Voucher',
  case_container: 'Case',
  cosmetic: 'Cosmetic',
  decor: 'Decor',
  event_item: 'Event item',
  trophy: 'Trophy',
  other: 'Other',
};

export const kindGroupIconUrl = (group: TItemKindGroup): string => `/kind-icons/${group}.png`;

/**
 * The type filter's chips, in display order. Each chip is a group of item kinds:
 * shields count as armor, so «Броня» sends `armor,shield` to the API.
 */
export const ITEM_KIND_GROUPS = {
  weapon: ['weapon'],
  armor: ['armor', 'shield'],
  tool: ['tool'],
  cosmetic: ['cosmetic'],
  key: ['key'],
  voucher: ['voucher'],
  case_container: ['case_container'],
  decor: ['decor'],
  event_item: ['event_item'],
  trophy: ['trophy'],
  other: ['other'],
} as const satisfies Readonly<Record<string, readonly TItemKind[]>>;

export type TItemKindGroup = keyof typeof ITEM_KIND_GROUPS;

/** Chip order. Object keys keep insertion order, so this follows the object above. */
export const ITEM_KIND_GROUP_ORDER: readonly TItemKindGroup[] = Object.keys(
  ITEM_KIND_GROUPS,
) as TItemKindGroup[];

/**
 * Narrows a raw URL value to a group, so `?type=laser` is ignored.
 * `Object.hasOwn`, not `in`: `'toString' in ITEM_KIND_GROUPS` is true.
 */
export const isItemKindGroup = (value: string): value is TItemKindGroup =>
  Object.hasOwn(ITEM_KIND_GROUPS, value);

/**
 * The type chip an item kind belongs to: shields sit under «Броня».
 * Every kind is in exactly one group, so the fallback only guards future kinds.
 */
export const kindGroupOf = (kind: TItemKind): TItemKindGroup =>
  ITEM_KIND_GROUP_ORDER.find((group: TItemKindGroup) =>
    (ITEM_KIND_GROUPS[group] as readonly TItemKind[]).includes(kind),
  ) ?? 'other';

/** Every rarity, lowest to highest: the order of the filter chips. */
export const ITEM_RARITIES: readonly TItemRarity[] = [
  'unknown',
  'common',
  'uncommon',
  'rare',
  'elite',
  'epic',
  'secret',
  'legendary',
  'prismatic',
] as const;

/**
 * Narrows a raw string (e.g. a URL parameter) to a rarity, so a hand-edited
 * `?rarity=godlike` is ignored instead of being sent to the API.
 */
export const isItemRarity = (value: string): value is TItemRarity =>
  (ITEM_RARITIES as readonly string[]).includes(value);

/**
 * The name to show: the Russian in-game name, then the pack ID, then the first alias
 * (legacy items have only that). `primaryAlias` is optional, so callers without it still fit.
 */
export const itemDisplayName = (item: {
  nameRu: string | null;
  nexoId: string | null;
  primaryAlias?: string | null;
}): string => item.nameRu ?? item.nexoId ?? item.primaryAlias ?? 'Unnamed item';

/** The asset kind, derived from the API: `'flat' | 'three_d' | 'unknown'`. */
export type TAssetKind = NonNullable<TItemDetails['asset']>['kind'];
