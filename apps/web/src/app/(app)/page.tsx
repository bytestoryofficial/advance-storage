import Typography from '@mui/material/Typography';

import { CollectionList } from '@/features/collections';

const HomePage = () => (
  <>
    <Typography variant="h1">Catalog</Typography>
    <CollectionList />
  </>
);

export default HomePage;
