import React from 'react';
import { Chip } from '@mui/material';
import { Role } from '@/types';

const ROLE_CONFIG: Record<Role, { label: string; bgcolor: string; color: string }> = {
  admin:         { label: 'Admin',         bgcolor: '#1B2D5B', color: '#fff' },
  buyer_agent:   { label: 'Buyer Agent',   bgcolor: '#1565C0', color: '#fff' },
  buyer:         { label: 'Buyer',         bgcolor: '#2E7D52', color: '#fff' },
  seller_agent:  { label: 'Seller Agent',  bgcolor: '#C9993A', color: '#fff' },
  seller:        { label: 'Seller',        bgcolor: '#C62828', color: '#fff' },
};

export const RoleBadge: React.FC<{ role: Role; size?: 'small' | 'medium' }> = ({ role, size = 'small' }) => {
  const cfg = ROLE_CONFIG[role] ?? { label: role, bgcolor: '#888', color: '#fff' };
  return (
    <Chip
      label={cfg.label}
      size={size}
      sx={{ bgcolor: cfg.bgcolor, color: cfg.color, fontWeight: 600, fontSize: '0.72rem' }}
    />
  );
};
