import { Suspense } from 'react';

import { InventoryView } from '@/features/inventory';

/**
 * A server component: the view holds all the client-side state.
 * `useSearchParams` (the filters) needs a Suspense boundary in the App Router.
 */
const InventoryPage = () => (
  <Suspense>
    <InventoryView />
  </Suspense>
);

export default InventoryPage;
