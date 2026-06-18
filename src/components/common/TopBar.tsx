import React from 'react';
import { AppBar, Toolbar, IconButton, Typography, Box, Breadcrumbs, Link } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { useUIStore } from '@/store/uiStore';
import { useLocation, Link as RouterLink } from 'react-router-dom';

const ROUTE_LABELS: Record<string, string> = {
  '':              'Dashboard',
  'transactions':  'Transactions',
  'templates':     'Templates',
  'users':         'Users',
  'audit':         'Audit Logs',
  'new':           'New',
  'edit':          'Edit',
};

function getBreadcrumbs(pathname: string) {
  const parts = pathname.split('/').filter(Boolean);
  const crumbs: { label: string; path: string }[] = [{ label: 'Home', path: '/' }];
  let acc = '';
  for (const part of parts) {
    acc += '/' + part;
    crumbs.push({ label: ROUTE_LABELS[part] ?? part, path: acc });
  }
  return crumbs;
}

export const TopBar: React.FC = () => {
  const { toggleSidebar } = useUIStore();
  const location = useLocation();
  const crumbs = getBreadcrumbs(location.pathname);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
      }}
    >
      <Toolbar sx={{ gap: 2, minHeight: '56px !important' }}>
        <IconButton edge="start" onClick={toggleSidebar} size="small">
          <MenuIcon />
        </IconButton>

        <Box sx={{ flex: 1 }}>
          <Breadcrumbs
            separator={<NavigateNextIcon fontSize="small" />}
            aria-label="breadcrumb"
            sx={{ '& .MuiBreadcrumbs-ol': { flexWrap: 'nowrap' } }}
          >
            {crumbs.map((crumb, i) =>
              i < crumbs.length - 1 ? (
                <Link
                  key={crumb.path}
                  component={RouterLink}
                  to={crumb.path}
                  underline="hover"
                  color="inherit"
                  sx={{ fontSize: '0.8rem' }}
                >
                  {crumb.label}
                </Link>
              ) : (
                <Typography key={crumb.path} sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'primary.main' }}>
                  {crumb.label}
                </Typography>
              )
            )}
          </Breadcrumbs>
        </Box>
      </Toolbar>
    </AppBar>
  );
};
