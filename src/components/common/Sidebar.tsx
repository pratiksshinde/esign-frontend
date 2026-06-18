import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer, Box, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Divider, Avatar, Tooltip, IconButton, Stack,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ArticleIcon from '@mui/icons-material/Article';
import PeopleIcon from '@mui/icons-material/People';
import DescriptionIcon from '@mui/icons-material/Description';
import HistoryIcon from '@mui/icons-material/History';
import LogoutIcon from '@mui/icons-material/Logout';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { authApi } from '@/api';
import { Role } from '@/types';

const DRAWER_WIDTH = 240;
const COLLAPSED_WIDTH = 64;

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard',    path: '/',             icon: <DashboardIcon />,   roles: ['admin', 'buyer_agent', 'buyer', 'seller_agent', 'seller'] },
  { label: 'Transactions', path: '/transactions', icon: <ArticleIcon />,     roles: ['admin', 'buyer_agent', 'buyer', 'seller_agent', 'seller'] },
  { label: 'Templates',    path: '/templates',    icon: <DescriptionIcon />, roles: ['admin', 'buyer_agent'] },
  { label: 'Users',        path: '/users',        icon: <PeopleIcon />,      roles: ['admin'] },
  { label: 'Audit Logs',   path: '/audit',        icon: <HistoryIcon />,     roles: ['admin'] },
];

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { sidebarOpen, setSidebarOpen } = useUIStore();

  const handleLogout = async () => {
    try { await authApi.logout(); } catch (_) { /* ignore */ }
    logout();
    navigate('/login');
  };

  const visibleItems = NAV_ITEMS.filter(
    (item) => user && item.roles.includes(user.role)
  );

  const width = sidebarOpen ? DRAWER_WIDTH : COLLAPSED_WIDTH;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width,
          overflowX: 'hidden',
          transition: 'width 0.2s ease',
        },
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: sidebarOpen ? 2 : 1,
          py: 2,
          minHeight: 64,
          gap: 1.5,
          justifyContent: sidebarOpen ? 'space-between' : 'center',
        }}
      >
        {sidebarOpen && (
          <Stack direction="row" alignItems="center" gap={1}>
            <HomeWorkIcon sx={{ color: '#C9993A', fontSize: 28 }} />
            <Box>
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, lineHeight: 1.1, fontSize: '0.95rem' }}>
                ContractSign
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.65rem' }}>
                Real Estate Platform
              </Typography>
            </Box>
          </Stack>
        )}
        {!sidebarOpen && <HomeWorkIcon sx={{ color: '#C9993A', fontSize: 28 }} />}
        {sidebarOpen && (
          <IconButton size="small" onClick={() => setSidebarOpen(false)} sx={{ color: 'rgba(255,255,255,0.5)' }}>
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

      {/* Nav */}
      <List sx={{ flex: 1, pt: 1 }}>
        {visibleItems.map((item) => {
          const active = location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <Tooltip key={item.path} title={!sidebarOpen ? item.label : ''} placement="right">
              <ListItemButton
                selected={active}
                onClick={() => navigate(item.path)}
                sx={{ px: sidebarOpen ? 1.5 : 1, justifyContent: sidebarOpen ? 'flex-start' : 'center' }}
              >
                <ListItemIcon
                  sx={{
                    color: active ? '#C9993A' : 'rgba(255,255,255,0.6)',
                    minWidth: sidebarOpen ? 40 : 'auto',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {sidebarOpen && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: active ? 600 : 400,
                      color: active ? '#fff' : 'rgba(255,255,255,0.7)',
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          );
        })}
      </List>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

      {/* User */}
      <Box sx={{ p: sidebarOpen ? 2 : 1 }}>
        {sidebarOpen ? (
          <Stack direction="row" alignItems="center" gap={1.5}>
            <Avatar sx={{ bgcolor: '#C9993A', width: 36, height: 36, fontSize: '0.85rem' }}>
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ color: '#fff', fontWeight: 600, fontSize: '0.8rem' }} noWrap>
                {user?.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem' }} noWrap>
                {user?.email}
              </Typography>
            </Box>
            <Tooltip title="Sign Out">
              <IconButton size="small" onClick={handleLogout} sx={{ color: 'rgba(255,255,255,0.5)' }}>
                <LogoutIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        ) : (
          <Tooltip title="Sign Out" placement="right">
            <IconButton onClick={handleLogout} sx={{ color: 'rgba(255,255,255,0.5)', width: '100%' }}>
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Drawer>
  );
};
