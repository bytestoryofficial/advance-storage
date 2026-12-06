import Typography from '@mui/material/Typography';

import { CollectionGrid } from '@/features/collections';
import { Suspense } from 'react';

const HomePage = () => (
  <>
    <Typography variant="h1" gutterBottom>
      Catalog
    </Typography>
    <Suspense>
      <CollectionGrid />
    </Suspense>
  </>
);

export default HomePage;
