import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders, testDocument, testTransaction, testUsers } from '../test-utils';
import { SigningWorkflow } from '@/components/workflow/SigningWorkflow';
import { useAuthStore } from '@/store/authStore';
import { Transaction, Workflow } from '@/types';

const mockWorkflow: Workflow = {
  id: 'workflow-001',
  documentId: testDocument.id,
  createdBy: testUsers.admin.id,
  status: 'draft',
  role2Email: 'buyer@contractsign.com',
  createdAt: '2024-01-15T00:00:00Z',
  updatedAt: '2024-01-15T00:00:00Z',
};

const workflowsApiMock = {
  getByDocument: vi.fn(),
  create: vi.fn(),
  submit: vi.fn(),
  updateRole3Email: vi.fn(),
};

vi.mock('@/api', () => ({
  workflowsApi: workflowsApiMock,
}));

const taggedDocument = {
  ...testDocument,
  tags: [
    testDocument.tags[0],
    {
      ...testDocument.tags[0],
      id: 'tag-002',
      assignedRole: 'seller' as const,
      y: 35,
    },
  ],
};

const renderWorkflow = (txOverride: Partial<Transaction> = {}) => {
  const tx = {
    ...testTransaction,
    documents: [taggedDocument],
    ...txOverride,
  };
  return renderWithProviders(<SigningWorkflow transaction={tx} />);
};

describe('SigningWorkflow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    workflowsApiMock.getByDocument.mockResolvedValue(null);
    workflowsApiMock.create.mockResolvedValue(mockWorkflow);
    workflowsApiMock.submit.mockResolvedValue({ ...mockWorkflow, status: 'submitted' });
    workflowsApiMock.updateRole3Email.mockResolvedValue({ ...mockWorkflow, status: 'role_3_sent' });
    useAuthStore.setState({ user: null, isAuthenticated: false });
  });

  it('shows DocuSeal email guidance to non-admin signers', () => {
    useAuthStore.setState({ user: testUsers.buyer, isAuthenticated: true });

    renderWorkflow();

    expect(screen.getByText(/handled through DocuSeal email requests/i)).toBeInTheDocument();
  });

  it('asks admin to upload and tag documents when no eligible document exists', () => {
    useAuthStore.setState({ user: testUsers.admin, isAuthenticated: true });

    renderWorkflow({ documents: [] });

    expect(screen.getByText(/Upload a transaction-specific PDF/i)).toBeInTheDocument();
  });

  it('renders workflow creation controls for an eligible tagged document', async () => {
    useAuthStore.setState({ user: testUsers.admin, isAuthenticated: true });

    renderWorkflow();

    expect(await screen.findByText('DocuSeal Workflow')).toBeInTheDocument();
    expect(screen.getByLabelText(/Role 2 Email/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create Workflow/i })).toBeInTheDocument();
  });

  it('shows submit button when an existing workflow is still draft', async () => {
    workflowsApiMock.getByDocument.mockResolvedValue(mockWorkflow);
    useAuthStore.setState({ user: testUsers.admin, isAuthenticated: true });

    renderWorkflow();

    expect(await screen.findByRole('button', { name: /Submit to DocuSeal/i })).toBeInTheDocument();
  });

  it('shows Role 3 email controls only after Role 2 webhook completion', async () => {
    workflowsApiMock.getByDocument.mockResolvedValue({
      ...mockWorkflow,
      status: 'role_3_email_needed',
      role2SignedAt: '2024-01-15T01:00:00Z',
    });
    useAuthStore.setState({ user: testUsers.admin, isAuthenticated: true });

    renderWorkflow();

    await waitFor(() => {
      expect(screen.getByText(/Role 2 has signed/i)).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/Role 3 Email/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Send Role 3 Request/i })).toBeInTheDocument();
  });
});
