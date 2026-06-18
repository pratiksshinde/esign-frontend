import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { theme } from '@/theme';

const wrap = (props: React.ComponentProps<typeof ConfirmDialog>) =>
  render(
    <ThemeProvider theme={theme}>
      <ConfirmDialog {...props} />
    </ThemeProvider>
  );

const baseProps = {
  open: true,
  title: 'Delete Record',
  message: 'Are you sure you want to delete this?',
  onConfirm: vi.fn(),
  onCancel: vi.fn(),
};

describe('ConfirmDialog', () => {
  it('TC-CD-01: renders title and message when open', () => {
    wrap(baseProps);
    expect(screen.getByText('Delete Record')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to delete this?')).toBeInTheDocument();
  });

  it('TC-CD-02: does not render when open is false', () => {
    wrap({ ...baseProps, open: false });
    expect(screen.queryByText('Delete Record')).not.toBeInTheDocument();
  });

  it('TC-CD-03: renders default Confirm and Cancel button labels', () => {
    wrap(baseProps);
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  it('TC-CD-04: renders custom confirmLabel and cancelLabel', () => {
    wrap({ ...baseProps, confirmLabel: 'Delete', cancelLabel: 'Keep' });
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep' })).toBeInTheDocument();
  });

  it('TC-CD-05: calls onConfirm when confirm button clicked', () => {
    const onConfirm = vi.fn();
    wrap({ ...baseProps, onConfirm });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('TC-CD-06: calls onCancel when cancel button clicked', () => {
    const onCancel = vi.fn();
    wrap({ ...baseProps, onCancel });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('TC-CD-07: disables buttons when loading is true', () => {
    wrap({ ...baseProps, loading: true });
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  });

  it('TC-CD-08: buttons are enabled when loading is false', () => {
    wrap({ ...baseProps, loading: false });
    expect(screen.getByRole('button', { name: 'Confirm' })).not.toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).not.toBeDisabled();
  });
});
