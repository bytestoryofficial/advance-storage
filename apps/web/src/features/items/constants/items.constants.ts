import { TItemDetails, TItemKind, TItemRarity } from '../items.types';

export const ITEM_PAGE_ENABLED: boolean = false;

export const ITEM_KIND_LABELS: Readonly<Record<TItemKind, string>> = {
  weapon: 'Weapon',
  tool: 'Tool',
  armor: 'Armor',
  shield: 'Shield',
  key: 'Key',
  case_container: 'Case',
  cosmetic: 'Cosmetic',
  decor: 'Decor',
  event_item: 'Event item',
  trophy: 'Trophy',
  other: 'Other',
};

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

export const RENDER_LABELS: Readonly<Record<TAssetKind, string>> = {
  flat: 'Flat icon',
  three_d: '3D model',
  unknown: 'Unknown model',
};
