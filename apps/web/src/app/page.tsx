import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';

const HomePage = () => (
  <Paper sx={{ m: 4, p: 3, maxWidth: 420 }}>
    <Typography variant="h1" gutterBottom>
      Advance Storage
    </Typography>
    <Typography color="text.secondary" sx={{ mb: 2 }}>
      Тема из 3D-превью
    </Typography>
    <Button variant="contained">Gold accent</Button>
  </Paper>
);

export default HomePage;
