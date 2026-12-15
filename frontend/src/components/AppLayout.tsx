import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Link as RouterLink, NavLink, Outlet } from 'react-router';
import { NotificationSnackbar } from './NotificationSnackbar';

const navButtonStyles = {
  whiteSpace: 'nowrap',
  '&.active': { backgroundColor: 'rgba(255, 255, 255, 0.16)' },
};

export const AppLayout = () => (
  <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
    <AppBar position="sticky" elevation={0}>
      <Toolbar sx={{ gap: 1 }}>
        <ShieldOutlinedIcon />
        <Typography
          variant="h6"
          component={RouterLink}
          to="/"
          noWrap
          sx={{ flexGrow: 1, minWidth: 0, color: 'inherit', textDecoration: 'none' }}
        >
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
            Moderation{' '}
          </Box>
          Dashboard
        </Typography>
        <Button color="inherit" component={NavLink} to="/" end sx={navButtonStyles}>
          Reviews
        </Button>
        <Button color="inherit" component={NavLink} to="/reviews/new" sx={navButtonStyles}>
          New review
        </Button>
      </Toolbar>
    </AppBar>

    <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 4 } }}>
      <Outlet />
    </Container>

    <NotificationSnackbar />
  </Box>
);
