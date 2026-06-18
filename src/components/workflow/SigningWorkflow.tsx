import React, { useMemo, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, MenuItem, Paper, Stack,
  TextField, Typography,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import EmailIcon from '@mui/icons-material/Email';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { workflowsApi } from '@/api';
import { Document, Transaction, Workflow } from '@/types';
import { useAuthStore } from '@/store/authStore';

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  submitted: 'Waiting for Role 2',
  role_3_email_needed: 'Role 3 Email Needed',
  role_3_sent: 'Waiting for Role 3',
  completed: 'Completed',
  failed: 'Failed',
};

const getStatusColor = (status?: string) => {
  if (status === 'completed') return 'success';
  if (status === 'failed') return 'error';
  if (status === 'role_3_email_needed') return 'warning';
  return 'info';
};

const getEligibleDocuments = (documents: Document[]) =>
  documents.filter((doc) =>
    doc.type === 'transaction_specific' &&
    doc.tags?.some((tag) => tag.assignedRole === 'buyer') &&
    doc.tags?.some((tag) => tag.assignedRole === 'seller')
  );

export const SigningWorkflow: React.FC<{ transaction: Transaction }> = ({ transaction }) => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const eligibleDocuments = useMemo(() => getEligibleDocuments(transaction.documents ?? []), [transaction.documents]);
  const [selectedDocumentId, setSelectedDocumentId] = useState(eligibleDocuments[0]?.id ?? '');
  const [role2Email, setRole2Email] = useState(transaction.buyerEmail ?? '');
  const [role3Email, setRole3Email] = useState(transaction.sellerEmail ?? '');
  const [error, setError] = useState<string | null>(null);

  const selectedDocument = eligibleDocuments.find((doc) => doc.id === selectedDocumentId);
  const isAdmin = user?.role === 'admin';

  const workflowQuery = useQuery({
    queryKey: ['workflow', selectedDocumentId],
    queryFn: () => workflowsApi.getByDocument(selectedDocumentId),
    enabled: !!selectedDocumentId,
    refetchInterval: 30_000,
  });

  const workflow = workflowQuery.data ?? null;

  const invalidateWorkflow = (wf?: Workflow | null) => {
    queryClient.invalidateQueries({ queryKey: ['workflow', selectedDocumentId] });
    queryClient.invalidateQueries({ queryKey: ['transaction', transaction.id] });
    if (wf?.documentId && wf.documentId !== selectedDocumentId) {
      queryClient.invalidateQueries({ queryKey: ['workflow', wf.documentId] });
    }
  };

  const createMutation = useMutation({
    mutationFn: () => workflowsApi.create({ documentId: selectedDocumentId, role2Email }),
    onSuccess: (wf) => {
      setError(null);
      invalidateWorkflow(wf);
    },
    onError: (err: any) => setError(err?.response?.data?.message ?? 'Failed to create workflow.'),
  });

  const submitMutation = useMutation({
    mutationFn: () => workflowsApi.submit(workflow!.id),
    onSuccess: (wf) => {
      setError(null);
      invalidateWorkflow(wf);
    },
    onError: (err: any) => setError(err?.response?.data?.message ?? 'Failed to submit workflow to DocuSeal.'),
  });

  const role3Mutation = useMutation({
    mutationFn: () => workflowsApi.updateRole3Email(workflow!.id, role3Email),
    onSuccess: (wf) => {
      setError(null);
      invalidateWorkflow(wf);
    },
    onError: (err: any) => setError(err?.response?.data?.message ?? 'Failed to update Role 3 email.'),
  });

  if (!isAdmin) {
    return (
      <Alert severity="info">
        Signing is handled through DocuSeal email requests. You will receive an email when it is your turn to sign.
      </Alert>
    );
  }

  if (eligibleDocuments.length === 0) {
    return (
      <Alert severity="info">
        Upload a transaction-specific PDF and place signature tags for buyer and seller before creating a DocuSeal workflow.
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight={600} mb={2.5}>DocuSeal Workflow</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
        <Stack gap={2}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} flexWrap="wrap">
            <Box>
              <Typography variant="h6" fontWeight={600}>Signing Package</Typography>
              <Typography variant="body2" color="text.secondary">
                Role 2 is the buyer tag signer. Role 3 is the seller tag signer.
              </Typography>
            </Box>
            {workflow && (
              <Chip
                label={STATUS_LABELS[workflow.status] ?? workflow.status}
                color={getStatusColor(workflow.status) as any}
                icon={workflow.status === 'completed' ? <CheckCircleIcon /> : <HourglassTopIcon />}
              />
            )}
          </Stack>

          <TextField
            select
            label="Document"
            value={selectedDocumentId}
            onChange={(event) => setSelectedDocumentId(event.target.value)}
            disabled={!!workflow}
            fullWidth
          >
            {eligibleDocuments.map((doc) => (
              <MenuItem key={doc.id} value={doc.id}>
                {doc.name}
              </MenuItem>
            ))}
          </TextField>

          {selectedDocument && (
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={`${selectedDocument.tags.length} tags`} size="small" />
              <Chip label={`Buyer tags: ${selectedDocument.tags.filter((tag) => tag.assignedRole === 'buyer').length}`} size="small" />
              <Chip label={`Seller tags: ${selectedDocument.tags.filter((tag) => tag.assignedRole === 'seller').length}`} size="small" />
            </Stack>
          )}

          {!workflow && (
            <>
              <TextField
                label="Role 2 Email"
                type="email"
                value={role2Email}
                onChange={(event) => setRole2Email(event.target.value)}
                fullWidth
              />
              <Button
                variant="contained"
                startIcon={createMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <EmailIcon />}
                onClick={() => createMutation.mutate()}
                disabled={!selectedDocumentId || !role2Email || createMutation.isPending}
              >
                {createMutation.isPending ? 'Creating…' : 'Create Workflow'}
              </Button>
            </>
          )}

          {workflow?.status === 'draft' && (
            <Button
              variant="contained"
              color="secondary"
              startIcon={submitMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
              onClick={() => submitMutation.mutate()}
              disabled={submitMutation.isPending}
            >
              {submitMutation.isPending ? 'Submitting…' : 'Submit to DocuSeal'}
            </Button>
          )}

          {workflow?.status === 'submitted' && (
            <Alert severity="info">
              DocuSeal has emailed Role 2. Role 3 email stays locked until the Role 2 completion webhook arrives.
            </Alert>
          )}

          {workflow?.status === 'role_3_email_needed' && (
            <Stack gap={1.5}>
              <Alert severity="success">
                Role 2 has signed. You can now enter the real Role 3 email.
              </Alert>
              <TextField
                label="Role 3 Email"
                type="email"
                value={role3Email}
                onChange={(event) => setRole3Email(event.target.value)}
                fullWidth
              />
              <Button
                variant="contained"
                startIcon={role3Mutation.isPending ? <CircularProgress size={16} color="inherit" /> : <EmailIcon />}
                onClick={() => role3Mutation.mutate()}
                disabled={!role3Email || role3Mutation.isPending}
              >
                {role3Mutation.isPending ? 'Sending…' : 'Send Role 3 Request'}
              </Button>
            </Stack>
          )}

          {workflow?.status === 'role_3_sent' && (
            <Alert severity="info">
              DocuSeal has emailed Role 3. The workflow will complete when the webhook confirms signing.
            </Alert>
          )}

          {workflow?.status === 'completed' && (
            <Alert severity="success" icon={<CheckCircleIcon />}>
              Workflow completed. Both DocuSeal signers have signed.
            </Alert>
          )}
        </Stack>
      </Paper>
    </Box>
  );
};
