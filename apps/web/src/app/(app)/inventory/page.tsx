import { InventoryHeader, InventoryTable } from '@/features/inventory';

/** A server component: only the header and the table need client-side state. */
const InventoryPage = () => (
  <>
    <InventoryHeader />
    <InventoryTable />
  </>
);

export default InventoryPage;
