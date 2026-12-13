import { Suspense } from 'react';

import { InventoryHeader, InventoryView } from '@/features/inventory';

/**
 * A server component: only the header and the view need client-side state.
 * `useSearchParams` (the filters) needs a Suspense boundary in the App Router.
 */
const InventoryPage = () => (
  <>
    <InventoryHeader />
    <Suspense>
      <InventoryView />
    </Suspense>
  </>
);

export default InventoryPage;
