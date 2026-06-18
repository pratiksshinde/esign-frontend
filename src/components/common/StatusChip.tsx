import React from 'react';
import { Chip, ChipProps } from '@mui/material';
import { TransactionStatus, DocumentStatus } from '@/types';

const TX_CONFIG: Record<TransactionStatus, { label: string; color: ChipProps['color']; sx: object }> = {
  draft:                 { label: 'Draft',               color: 'default',  sx: { bgcolor: '#F5F7FA', color: '#5A6278' } },
  buyer_agent_signing:   { label: 'Buyer Agent Signing', color: 'info',     sx: {} },
  buyer_signing:         { label: 'Buyer Signing',       color: 'info',     sx: {} },
  seller_agent_signing:  { label: 'Seller Agent Signing',color: 'warning',  sx: {} },
  awaiting_seller_email: { label: 'Awaiting Seller Email',color: 'warning', sx: {} },
  seller_signing:        { label: 'Seller Signing',      color: 'warning',  sx: {} },
  completed:             { label: 'Completed',           color: 'success',  sx: {} },
  cancelled:             { label: 'Cancelled',           color: 'error',    sx: {} },
};

const DOC_CONFIG: Record<DocumentStatus, { label: string; color: ChipProps['color'] }> = {
  pending:      { label: 'Pending',      color: 'default' },
  tags_placed:  { label: 'Tags Placed',  color: 'info' },
  signing:      { label: 'Signing',      color: 'warning' },
  signed:       { label: 'Signed',       color: 'success' },
};

interface TransactionStatusChipProps {
  status: TransactionStatus;
  size?: ChipProps['size'];
}

export const TransactionStatusChip: React.FC<TransactionStatusChipProps> = ({ status, size = 'small' }) => {
  const cfg = TX_CONFIG[status] ?? { label: status, color: 'default' as const, sx: {} };
  return <Chip label={cfg.label} color={cfg.color} size={size} sx={{ fontWeight: 600, ...cfg.sx }} />;
};

interface DocumentStatusChipProps {
  status: DocumentStatus;
  size?: ChipProps['size'];
}

export const DocumentStatusChip: React.FC<DocumentStatusChipProps> = ({ status, size = 'small' }) => {
  const cfg = DOC_CONFIG[status] ?? { label: status, color: 'default' as const };
  return <Chip label={cfg.label} color={cfg.color} size={size} sx={{ fontWeight: 600 }} />;
};
