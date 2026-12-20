'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import {
  ITEM_KIND_GROUP_ORDER,
  ITEM_KIND_GROUPS,
  kindGroupIconUrl,
  TItemKindGroup,
} from '../../constants/items.constants';
import { itemQueries } from '../../items.queries';
import { TItemKind, TKindCounts, TKindFacetFilters } from '../../items.types';

import { AllIcon, Count, KindChip, KindIcon, KindRow } from './kind-filter.styles';

// ============================================ TYPES ============================================

interface IKindFilterProps {
  filters: TKindFacetFilters;
  active: TItemKindGroup | '';
  onChange: (group: TItemKindGroup | '') => void;
}

// ============================================ HELPERS ============================================

/** A chip's number: the sum of its kinds ("Броня" = armor + shield). */
const groupCount = (counts: TKindCounts, group: TItemKindGroup): number => {
  const kinds: readonly TItemKind[] = ITEM_KIND_GROUPS[group];

  return kinds.reduce((sum: number, kind: TItemKind): number => sum + (counts[kind] ?? 0), 0);
};

/** Every item under the current filters: the "All" chip's number. */
const totalCount = (counts: TKindCounts): number =>
  Object.values(counts).reduce((sum: number, count: number | undefined) => sum + (count ?? 0), 0);

// ============================================ COMPONENT ============================================

/**
 * The catalog's type filter: "All", then one pill per kind group with its icon and item count.
 * A single choice: clicking the active pill (or "All") clears it.
 */
export const KindFilter = ({ filters, active, onChange }: IKindFilterProps) => {
  const t = useTranslations('kindFilter');
  const { data } = useQuery(itemQueries.kindCounts(filters));

  const chips = data
    ? ITEM_KIND_GROUP_ORDER.map((group: TItemKindGroup) => {
        const count: number = groupCount(data.counts, group);
        const isActive: boolean = group === active;

        if (count === 0 && !isActive) return null;

        return (
          <KindChip
            key={group}
            data-active={isActive}
            aria-pressed={isActive}
            onClick={() => onChange(isActive ? '' : group)}
          >
            <KindIcon
              data-kind-icon
              src={kindGroupIconUrl(group)}
              alt=""
              width={16}
              height={16}
              aria-hidden
            />

            {t(`group.${group}`)}

            <Count>{count}</Count>
          </KindChip>
        );
      })
    : null;

  const allChip = data ? (
    <KindChip data-active={active === ''} aria-pressed={active === ''} onClick={() => onChange('')}>
      <AllIcon
        data-kind-icon
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M4 4h7v7H4Z M13 4h7v7h-7Z M4 13h7v7H4Z M13 13h7v7h-7Z" />
      </AllIcon>

      {t('all')}

      <Count>{totalCount(data.counts)}</Count>
    </KindChip>
  ) : null;

  return (
    <KindRow role="group" aria-label={t('label')} aria-busy={!data}>
      {allChip}
      {chips}
    </KindRow>
  );
};
