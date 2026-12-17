import { Suspense } from 'react';

import { CatalogHeader, type IItemFilters } from '@/features/items';
import { CollectionGrid } from '@/features/collections';

const CATALOG_FILTERS: IItemFilters = {};

const HomePage = () => (
  <>
    <CatalogHeader filters={CATALOG_FILTERS} />
    <Suspense>
      <CollectionGrid />
    </Suspense>
  </>
);

export default HomePage;
