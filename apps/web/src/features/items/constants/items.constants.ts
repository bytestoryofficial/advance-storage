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

/** The Russian in-game name is the real name; the ID is the fallback for unnamed items. */
export const itemDisplayName = (item: { nameRu: string | null; nexoId: string | null }): string =>
  item.nameRu ?? item.nexoId ?? 'Unnamed item';

/** The asset kind, derived from the API: `'flat' | 'three_d' | 'unknown'`. */
export type TAssetKind = NonNullable<TItemDetails['asset']>['kind'];

export const RENDER_LABELS: Readonly<Record<TAssetKind, string>> = {
  flat: 'Flat icon',
  three_d: '3D model',
  unknown: 'Unknown model',
};
