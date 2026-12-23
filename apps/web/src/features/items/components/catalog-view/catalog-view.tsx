'use client';

import { DEFAULT_ITEM_SORT, type TItemSort } from '@advance-storage/shared/schemas/item-sort';

import { CollectionProgress } from '@/features/inventory';

import { ResetFilters } from '@/components/reset-filters/reset-filters';
import { RarityFilter } from '@/components/rarity-filter/rarity-filter';
import {
  ColumnsRoot,
  MainColumn,
  FittedSideColumn,
} from '@/components/page-columns/page-columns.styles';

import { CatalogFilters } from '../catalog-filters/catalog-filters';
import { CatalogHeader } from '../catalog-header/catalog-header';
import { CatalogGrid } from '../catalog-grid/catalog-grid';
import { KindFilter } from '../kind-filter/kind-filter';
import { ChipsRow } from './catalog-view.styles';

import { CATALOG_PARAMS, TCatalogParam, useCatalogFilters } from '../../hooks/use-catalog-filters';

/**
 * The catalog page's content. Reads the filters from the URL once and hands them down,
 * so the title's count, the filter bar and the grid always show the same filters.
 */
export const CatalogView = () => {
  const {
    filters,
    facetFilters,
    search,
    collection,
    sort,
    setParam,
    rarity,
    type,
    activeCount,
    clearAll,
  } = useCatalogFilters();

  const handleParam = (name: TCatalogParam) => (value: string) => setParam(name, value);

  const handleSort = (next: TItemSort): void =>
    setParam(CATALOG_PARAMS.sort, next === DEFAULT_ITEM_SORT ? '' : next);

  return (
    <ColumnsRoot>
      <MainColumn>
        <CatalogHeader filters={filters} />
        <CatalogFilters
          search={search}
          collection={collection}
          sort={sort}
          onSearchChange={handleParam(CATALOG_PARAMS.search)}
          onCollectionChange={handleParam(CATALOG_PARAMS.collection)}
          onSortChange={handleSort}
        />

        <ChipsRow>
          <KindFilter
            filters={facetFilters}
            active={type}
            onChange={handleParam(CATALOG_PARAMS.type)}
          />

          <ResetFilters count={activeCount} onReset={clearAll} />
        </ChipsRow>

        <CatalogGrid filters={filters} onClearFilters={clearAll} />
      </MainColumn>

      <FittedSideColumn>
        <CollectionProgress
          activeSlug={collection}
          onSelect={handleParam(CATALOG_PARAMS.collection)}
        />
        <RarityFilter active={rarity} onChange={handleParam(CATALOG_PARAMS.rarity)} />
      </FittedSideColumn>
    </ColumnsRoot>
  );
};
