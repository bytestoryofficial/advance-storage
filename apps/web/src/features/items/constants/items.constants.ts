import { TItemDetails, TItemKind } from '../items.types';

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
