import React from 'react';
import { Box, Skeleton, Typography, Button, Stack } from '@mui/material';
import InboxIcon from '@mui/icons-material/Inbox';

// ─── Page Loader ─────────────────────────────────────────────────────────────

export const PageLoader: React.FC = () => (
  <Box sx={{ p: 3 }}>
    {[...Array(5)].map((_, i) => (
      <Skeleton key={i} variant="rectangular" height={52} sx={{ mb: 1, borderRadius: 1 }} />
    ))}
  </Box>
);

// ─── Card Loader ──────────────────────────────────────────────────────────────

export const CardLoader: React.FC = () => (
  <Box sx={{ p: 2 }}>
    <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 2, mb: 1 }} />
    <Skeleton width="60%" />
    <Skeleton width="40%" />
  </Box>
);

// ─── Empty State ──────────────────────────────────────────────────────────────

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action, icon }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      py: 8,
      px: 4,
      textAlign: 'center',
    }}
  >
    <Box sx={{ color: 'text.disabled', mb: 2, fontSize: 64 }}>
      {icon ?? <InboxIcon sx={{ fontSize: 64 }} />}
    </Box>
    <Typography variant="h5" gutterBottom sx={{ color: 'text.primary', fontWeight: 600 }}>
      {title}
    </Typography>
    {description && (
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 400 }}>
        {description}
      </Typography>
    )}
    {action && (
      <Button variant="contained" onClick={action.onClick}>
        {action.label}
      </Button>
    )}
  </Box>
);

// ─── Error State ──────────────────────────────────────────────────────────────

export const ErrorState: React.FC<{ message?: string; onRetry?: () => void }> = ({
  message = 'Something went wrong.',
  onRetry,
}) => (
  <Stack alignItems="center" spacing={2} py={6}>
    <Typography color="error" variant="h6">
      {message}
    </Typography>
    {onRetry && (
      <Button variant="outlined" onClick={onRetry}>
        Try Again
      </Button>
    )}
  </Stack>
);
