import { TCollectionKind } from '../collections.types';

export const COLLECTION_KIND_LABELS: Readonly<Record<TCollectionKind, string>> = {
  case: 'Case',
  set: 'Set',
  event: 'Event',
  other: 'Other',
};

export type TKindFilter = TCollectionKind | 'all';

export const KIND_FILTERS: readonly { value: TKindFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'case', label: 'Cases' },
  { value: 'set', label: 'Sets' },
  { value: 'event', label: 'Events' },
  { value: 'other', label: 'Other' },
];

/** Narrows a URL value to a known kind; anything else means "no filter". */
export const isCollectionKind = (value: string | null): value is TCollectionKind =>
  value !== null && value in COLLECTION_KIND_LABELS;
