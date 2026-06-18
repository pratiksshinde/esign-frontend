import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import { MemoryRouter } from 'react-router-dom';
import { theme } from '@/theme';
import { User, Transaction, Document, DocumentTag, PropertyDetail } from '@/types';

// ─── Render Helper ─────────────────────────────────────────────────────────────

interface WrapperOptions extends RenderOptions {
  initialRoute?: string;
}

export function renderWithProviders(ui: React.ReactElement, options: WrapperOptions = {}) {
  const { initialRoute = '/', ...rest } = options;

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <MemoryRouter initialEntries={[initialRoute]}>
            {children}
          </MemoryRouter>
        </ThemeProvider>
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...rest });
}

// ─── Fixtures ─────────────────────────────────────────────────────────────────

export const testUsers = {
  admin: {
    id: 'user-admin-001', email: 'admin@contractsign.com',
    name: 'System Admin', role: 'admin' as const,
    createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  } satisfies User,

  buyerAgent: {
    id: 'user-agent-001', email: 'buyer.agent@contractsign.com',
    name: 'Alice Johnson', role: 'buyer_agent' as const,
    createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  } satisfies User,

  buyer: {
    id: 'user-buyer-001', email: 'buyer@contractsign.com',
    name: 'Bob Smith', role: 'buyer' as const,
    createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  } satisfies User,

  sellerAgent: {
    id: 'user-seller-agent-001', email: 'seller.agent@contractsign.com',
    name: 'Carol Williams', role: 'seller_agent' as const,
    createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  } satisfies User,

  seller: {
    id: 'user-seller-001', email: 'seller@contractsign.com',
    name: 'David Brown', role: 'seller' as const,
    createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  } satisfies User,
};

export const testProperty: PropertyDetail = {
  id: 'prop-001',
  address: '123 Oak Street, Manhattan, NY 10001',
  listingPrice: 1250000,
  sellerName: 'David Brown',
  sellerEmail: 'seller@contractsign.com',
  sellerAgentName: 'Carol Williams',
  sellerAgentEmail: 'seller.agent@contractsign.com',
  propertyDetails: '3BR/2BA condo, 1,450 sq ft',
  disclosureDocuments: ['NYS Agency Disclosure.pdf'],
  narDocuments: [],
  createdAt: '2024-01-01T00:00:00Z',
};

export const testTag: DocumentTag = {
  id: 'tag-001', documentId: 'doc-001',
  type: 'signature', assignedRole: 'buyer',
  pageNumber: 1, x: 10, y: 20, width: 18, height: 5,
  label: undefined, required: true,
  createdAt: '2024-01-15T00:00:00Z',
};

export const testDocument: Document = {
  id: 'doc-001', transactionId: 'tx-001',
  name: 'Purchase Agreement.pdf',
  type: 'transaction_specific', status: 'pending',
  filePath: './uploads/test.pdf', pageCount: 3, signingOrder: 0,
  tags: [testTag], signatures: [],
  createdAt: '2024-01-15T00:00:00Z',
};

export const testTransaction: Transaction = {
  id: 'tx-001',
  propertyAddress: '123 Oak Street, Manhattan, NY 10001',
  buyerName: 'Bob Smith', buyerEmail: 'buyer@contractsign.com',
  status: 'draft', currentSigningStep: 0,
  participants: [], documents: [testDocument],
  propertyDetail: testProperty,
  createdAt: '2024-01-15T00:00:00Z',
  updatedAt: '2024-01-15T00:00:00Z',
  createdBy: 'user-agent-001',
};
