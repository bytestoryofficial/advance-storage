import Typography from '@mui/material/Typography';

import { InventoryTable } from '@/features/inventory';

const InventoryPage = () => (
  <>
    <Typography variant="h1" gutterBottom>
      My inventory
    </Typography>
    <InventoryTable />
  </>
);

export default InventoryPage;
