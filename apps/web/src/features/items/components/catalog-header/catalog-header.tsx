'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { PageTitle } from '@/components/page-title/page-title';

import type { IItemFilters } from '../../items.types';
import { itemQueries } from '../../items.queries';

interface ICatalogHeaderProps {
  filters: IItemFilters;
}

/** The catalog's title, counting exactly the items the filters match. */
export const CatalogHeader = ({ filters }: ICatalogHeaderProps) => {
  const t = useTranslations('catalog');
  const { data } = useInfiniteQuery(itemQueries.list(filters));

  return (
    <PageTitle
      eyebrow={t('eyebrow')}
      title={t('title')}
      titleAccent={t('titleAccent')}
      count={data?.pages[0]?.total ?? null}
    />
  );
};
