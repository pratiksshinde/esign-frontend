import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { PageLoader, EmptyState, ErrorState } from '@/components/common/LoadingStates';
import { theme } from '@/theme';

const wrap = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

describe('PageLoader', () => {
  it('TC-LS-01: renders skeleton elements', () => {
    const { container } = wrap(<PageLoader />);
    expect(container.querySelectorAll('.MuiSkeleton-root').length).toBeGreaterThan(0);
  });
});

describe('EmptyState', () => {
  it('TC-LS-02: renders title', () => {
    wrap(<EmptyState title="Nothing here yet" />);
    expect(screen.getByText('Nothing here yet')).toBeInTheDocument();
  });

  it('TC-LS-03: renders description when provided', () => {
    wrap(<EmptyState title="Empty" description="Create something to get started." />);
    expect(screen.getByText('Create something to get started.')).toBeInTheDocument();
  });

  it('TC-LS-04: does not render description when omitted', () => {
    wrap(<EmptyState title="Empty" />);
    expect(screen.queryByText(/get started/)).not.toBeInTheDocument();
  });

  it('TC-LS-05: renders action button with correct label', () => {
    const onClick = vi.fn();
    wrap(<EmptyState title="Empty" action={{ label: 'Add Item', onClick }} />);
    expect(screen.getByRole('button', { name: 'Add Item' })).toBeInTheDocument();
  });

  it('TC-LS-06: calls action onClick when button clicked', () => {
    const onClick = vi.fn();
    wrap(<EmptyState title="Empty" action={{ label: 'Add Item', onClick }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add Item' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('TC-LS-07: renders without action button when not provided', () => {
    wrap(<EmptyState title="Empty" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('ErrorState', () => {
  it('TC-LS-08: renders default error message', () => {
    wrap(<ErrorState />);
    expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
  });

  it('TC-LS-09: renders custom error message', () => {
    wrap(<ErrorState message="Failed to load data." />);
    expect(screen.getByText('Failed to load data.')).toBeInTheDocument();
  });

  it('TC-LS-10: renders retry button and calls onRetry when clicked', () => {
    const onRetry = vi.fn();
    wrap(<ErrorState onRetry={onRetry} />);
    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
