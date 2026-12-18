import { Suspense } from 'react';

import { CatalogView } from '@/features/items';

const HomePage = () => (
  <Suspense>
    <CatalogView />
  </Suspense>
);

export default HomePage;
