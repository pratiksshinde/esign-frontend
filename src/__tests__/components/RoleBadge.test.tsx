import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { RoleBadge } from '@/components/common/RoleBadge';
import { theme } from '@/theme';
import { Role } from '@/types';

const wrap = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

const roles: Role[] = ['admin', 'buyer_agent', 'buyer', 'seller_agent', 'seller'];

describe('RoleBadge', () => {
  it('TC-RB-01: renders Admin badge', () => {
    wrap(<RoleBadge role="admin" />);
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('TC-RB-02: renders Buyer Agent badge', () => {
    wrap(<RoleBadge role="buyer_agent" />);
    expect(screen.getByText('Buyer Agent')).toBeInTheDocument();
  });

  it('TC-RB-03: renders Buyer badge', () => {
    wrap(<RoleBadge role="buyer" />);
    expect(screen.getByText('Buyer')).toBeInTheDocument();
  });

  it('TC-RB-04: renders Seller Agent badge', () => {
    wrap(<RoleBadge role="seller_agent" />);
    expect(screen.getByText('Seller Agent')).toBeInTheDocument();
  });

  it('TC-RB-05: renders Seller badge', () => {
    wrap(<RoleBadge role="seller" />);
    expect(screen.getByText('Seller')).toBeInTheDocument();
  });

  it('TC-RB-06: renders all roles without crashing', () => {
    roles.forEach((role) => {
      const { unmount } = wrap(<RoleBadge role={role} />);
      unmount();
    });
  });

  it('TC-RB-07: accepts medium size prop', () => {
    const { container } = wrap(<RoleBadge role="buyer" size="medium" />);
    expect(container.firstChild).toBeTruthy();
  });
});
