import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { TransactionStatusChip, DocumentStatusChip } from '@/components/common/StatusChip';
import { theme } from '@/theme';
import { TransactionStatus, DocumentStatus } from '@/types';

const wrap = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

describe('TransactionStatusChip', () => {
  const statuses: TransactionStatus[] = [
    'draft', 'buyer_agent_signing', 'buyer_signing',
    'seller_agent_signing', 'awaiting_seller_email',
    'seller_signing', 'completed', 'cancelled',
  ];

  it('TC-SC-01: renders Draft chip', () => {
    wrap(<TransactionStatusChip status="draft" />);
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('TC-SC-02: renders Completed chip', () => {
    wrap(<TransactionStatusChip status="completed" />);
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('TC-SC-03: renders Cancelled chip', () => {
    wrap(<TransactionStatusChip status="cancelled" />);
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });

  it('TC-SC-04: renders Buyer Agent Signing chip', () => {
    wrap(<TransactionStatusChip status="buyer_agent_signing" />);
    expect(screen.getByText('Buyer Agent Signing')).toBeInTheDocument();
  });

  it('TC-SC-05: renders Awaiting Seller Email chip', () => {
    wrap(<TransactionStatusChip status="awaiting_seller_email" />);
    expect(screen.getByText('Awaiting Seller Email')).toBeInTheDocument();
  });

  it('TC-SC-06: renders all transaction statuses without crashing', () => {
    statuses.forEach((status) => {
      const { unmount } = wrap(<TransactionStatusChip status={status} />);
      unmount();
    });
  });
});

describe('DocumentStatusChip', () => {
  const docStatuses: DocumentStatus[] = ['pending', 'tags_placed', 'signing', 'signed'];

  it('TC-SC-07: renders Pending chip', () => {
    wrap(<DocumentStatusChip status="pending" />);
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('TC-SC-08: renders Tags Placed chip', () => {
    wrap(<DocumentStatusChip status="tags_placed" />);
    expect(screen.getByText('Tags Placed')).toBeInTheDocument();
  });

  it('TC-SC-09: renders Signing chip', () => {
    wrap(<DocumentStatusChip status="signing" />);
    expect(screen.getByText('Signing')).toBeInTheDocument();
  });

  it('TC-SC-10: renders Signed chip', () => {
    wrap(<DocumentStatusChip status="signed" />);
    expect(screen.getByText('Signed')).toBeInTheDocument();
  });

  it('TC-SC-11: renders all document statuses without crashing', () => {
    docStatuses.forEach((status) => {
      const { unmount } = wrap(<DocumentStatusChip status={status} />);
      unmount();
    });
  });

  it('TC-SC-12: accepts custom size prop', () => {
    const { container } = wrap(<DocumentStatusChip status="signed" size="medium" />);
    expect(container.firstChild).toBeTruthy();
  });
});
