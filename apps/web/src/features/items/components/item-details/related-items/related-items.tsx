'use client';

import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { inventoryQueries } from '@/features/inventory/inventory.queries';
import { useQuickAdd } from '@/features/inventory/use-inventory-mutations';

import { itemQueries, RELATED_ITEMS_LIMIT } from '../../../items.queries';
import type { TItemListEntry } from '../../../items.types';
import { CATALOG_PARAMS } from '../../../hooks/use-catalog-filters';
import { ItemCard } from '../../item-card/item-card';

import {
  CaseName,
  RelatedGrid,
  RelatedHeader,
  RelatedRoot,
  RelatedTitle,
  SeeAllLink,
} from './related-items.styles';

// ============================================ TYPES ============================================

interface IRelatedItemsProps {
  caseSlug: string;
  caseName: string;
  // The item on the page: not shown again in its own list
  excludeId: string;
}

// ============================================ COMPONENT ============================================

/**
 * A row of other items from the same case, as catalog cards, and a link to the whole case
 * in the catalog. Hidden while loading or when the case has nothing else: it sits below
 * the fold, so appearing late moves nothing the member is looking at.
 */
export const RelatedItems = ({ caseSlug, caseName, excludeId }: IRelatedItemsProps) => {
  const t = useTranslations('itemPage.related');
  const { data } = useQuery(itemQueries.related(caseSlug));
  const { data: owned } = useQuery(inventoryQueries.owned());
  const quickAdd = useQuickAdd();

  const items: TItemListEntry[] = (data?.items ?? [])
    .filter((entry: TItemListEntry) => entry.id !== excludeId)
    .slice(0, RELATED_ITEMS_LIMIT - 1);

  if (items.length === 0) return null;

  const cards = items.map((entry: TItemListEntry) => (
    <li key={entry.id}>
      <ItemCard
        item={entry}
        ownedCount={owned?.[entry.id] ?? 0}
        onAdd={() => quickAdd.mutate(entry.id)}
      />
    </li>
  ));

  return (
    <RelatedRoot aria-labelledby="related-title">
      <RelatedHeader>
        <RelatedTitle id="related-title">
          {t('title')} <CaseName>{caseName}</CaseName>
        </RelatedTitle>
        <SeeAllLink href={`/?${CATALOG_PARAMS.collection}=${caseSlug}`}>
          {t('seeAll')} <ArrowForwardRounded fontSize="inherit" aria-hidden />
        </SeeAllLink>
      </RelatedHeader>
      <RelatedGrid>{cards}</RelatedGrid>
    </RelatedRoot>
  );
};
