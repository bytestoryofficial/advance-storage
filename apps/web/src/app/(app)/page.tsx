import { CatalogGrid, CatalogHeader, type IItemFilters } from '@/features/items';

const CATALOG_FILTERS: IItemFilters = {};

const HomePage = () => (
  <>
    <CatalogHeader filters={CATALOG_FILTERS} />
    <CatalogGrid filters={CATALOG_FILTERS} />
  </>
);

export default HomePage;
