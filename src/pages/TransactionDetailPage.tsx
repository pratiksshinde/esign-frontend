import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Stack, Chip, Divider,
  Button, Alert, Tab, Tabs, Paper, Avatar,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import HistoryIcon from '@mui/icons-material/History';
import ArticleIcon from '@mui/icons-material/Article';
import GroupIcon from '@mui/icons-material/Group';
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { transactionsApi } from '@/api';
import { TransactionStatusChip } from '@/components/common/StatusChip';
import { RoleBadge } from '@/components/common/RoleBadge';
import { PageLoader, ErrorState } from '@/components/common/LoadingStates';
import { DocumentUploadPanel } from '@/components/documents/DocumentUploadPanel';
import { SigningWorkflow } from '@/components/workflow/SigningWorkflow';
import { useAuthStore } from '@/store/authStore';
import { format } from 'date-fns';
import { AuditLog } from '@/types';

// ─── Info Row ─────────────────────────────────────────────────────────────────

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <Box>
    <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em">
      {label}
    </Typography>
    <Box mt={0.25}>{typeof value === 'string' ? <Typography variant="body2" fontWeight={500}>{value}</Typography> : value}</Box>
  </Box>
);

// ─── Audit Log Tab ────────────────────────────────────────────────────────────

const AuditTab: React.FC<{ transactionId: string }> = ({ transactionId }) => {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['audit', transactionId],
    queryFn: () => transactionsApi.getAuditLogs(transactionId),
  });

  if (isLoading) return <PageLoader />;

  return (
    <Stack gap={1.5} mt={1}>
      {logs.length === 0 ? (
        <Typography color="text.secondary" variant="body2">No audit entries yet.</Typography>
      ) : (
        logs.map((log: AuditLog) => (
          <Paper key={log.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
            <Stack direction="row" gap={2} alignItems="flex-start">
              <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, fontSize: '0.75rem' }}>
                {log.user?.name?.charAt(0) ?? '?'}
              </Avatar>
              <Box flex={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" fontWeight={600}>{log.action}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {format(new Date(log.createdAt), 'MMM d, yyyy HH:mm')}
                  </Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  by {log.user?.name ?? 'Unknown'} ({log.user?.email})
                </Typography>
                {log.details && (
                  <Box sx={{ mt: 0.5, p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                    <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                      {JSON.stringify(log.details, null, 2)}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Stack>
          </Paper>
        ))
      )}
    </Stack>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const TransactionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [tab, setTab] = useState(0);

  const { data: transaction, isLoading, isError, refetch } = useQuery({
    queryKey: ['transaction', id],
    queryFn: () => transactionsApi.get(id!),
    enabled: !!id,
    refetchInterval: 30_000,
  });

  if (isLoading) return <PageLoader />;
  if (isError || !transaction) return <ErrorState onRetry={refetch} />;

  const isBuyerAgent = user?.role === 'buyer_agent';
  const isAdmin = user?.role === 'admin';
  const canUploadDocs = (isBuyerAgent || isAdmin) && transaction.status === 'draft';
  const canPlaceTags = (isBuyerAgent || isAdmin) && transaction.status === 'draft';

  const property = transaction.propertyDetail;

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" alignItems="center" gap={1} mb={0.5}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/transactions')} size="small">
          Transactions
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} gap={2} mb={3}>
        <Box>
          <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
            <Typography variant="h2">{transaction.propertyAddress}</Typography>
            <TransactionStatusChip status={transaction.status} />
          </Stack>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Created {format(new Date(transaction.createdAt), 'MMMM d, yyyy')}
          </Typography>
        </Box>
      </Stack>

      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid item xs={12} lg={8}>
          {/* Tabs */}
          <Card sx={{ mb: 3 }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: '1px solid', borderColor: 'divider', px: 2 }}>
              <Tab label="Documents" icon={<ArticleIcon fontSize="small" />} iconPosition="start" />
              <Tab label="Signing Workflow" icon={<GroupIcon fontSize="small" />} iconPosition="start" />
              <Tab label="Audit Log" icon={<HistoryIcon fontSize="small" />} iconPosition="start" />
            </Tabs>
            <CardContent sx={{ p: 3 }}>
              {tab === 0 && (
                <DocumentUploadPanel
                  transactionId={transaction.id}
                  documents={transaction.documents ?? []}
                  canUpload={canUploadDocs}
                  canPlaceTags={canPlaceTags}
                />
              )}
              {tab === 1 && <SigningWorkflow transaction={transaction} />}
              {tab === 2 && <AuditTab transactionId={transaction.id} />}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column */}
        <Grid item xs={12} lg={4}>
          <Stack gap={3}>
            {/* Buyer Info */}
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" alignItems="center" gap={1} mb={2}>
                  <PersonIcon color="primary" fontSize="small" />
                  <Typography variant="h6">Buyer Details</Typography>
                </Stack>
                <Stack gap={1.5}>
                  <InfoRow label="Buyer Name" value={transaction.buyerName} />
                  <InfoRow label="Buyer Email" value={transaction.buyerEmail} />
                  {transaction.sellerEmail && (
                    <InfoRow label="Seller Email" value={transaction.sellerEmail} />
                  )}
                </Stack>
              </CardContent>
            </Card>

            {/* Property Info */}
            {property && (
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" alignItems="center" gap={1} mb={2}>
                    <HomeIcon color="primary" fontSize="small" />
                    <Typography variant="h6">Property Details</Typography>
                  </Stack>
                  <Stack gap={1.5}>
                    <InfoRow
                      label="Listing Price"
                      value={
                        <Stack direction="row" alignItems="center" gap={0.5}>
                          <AttachMoneyIcon sx={{ fontSize: 16, color: 'success.main' }} />
                          <Typography variant="body2" fontWeight={600} color="success.main">
                            {property.listingPrice.toLocaleString()}
                          </Typography>
                        </Stack>
                      }
                    />
                    <InfoRow label="Seller Name" value={property.sellerName} />
                    <InfoRow label="Seller Email" value={property.sellerEmail} />
                    <InfoRow label="Seller Agent" value={property.sellerAgentName} />
                    <InfoRow label="Seller Agent Email" value={property.sellerAgentEmail} />
                    {property.propertyDetails && (
                      <>
                        <Divider />
                        <InfoRow label="Details" value={property.propertyDetails} />
                      </>
                    )}
                    {property.disclosureDocuments?.length > 0 && (
                      <>
                        <Divider />
                        <Box>
                          <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em">
                            Disclosure Documents
                          </Typography>
                          <Stack direction="row" flexWrap="wrap" gap={0.5} mt={0.5}>
                            {property.disclosureDocuments.map((doc) => (
                              <Chip key={doc} label={doc} size="small" variant="outlined" />
                            ))}
                          </Stack>
                        </Box>
                      </>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            )}

            {/* Participants */}
            {transaction.participants?.length > 0 && (
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" alignItems="center" gap={1} mb={2}>
                    <GroupIcon color="primary" fontSize="small" />
                    <Typography variant="h6">Participants</Typography>
                  </Stack>
                  <Stack gap={1.5}>
                    {transaction.participants.map((p) => (
                      <Stack key={p.id} direction="row" alignItems="center" justifyContent="space-between">
                        <Stack direction="row" alignItems="center" gap={1}>
                          <Avatar sx={{ width: 28, height: 28, fontSize: '0.7rem', bgcolor: 'primary.main' }}>
                            {p.user?.name?.charAt(0) ?? '?'}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={500} fontSize="0.82rem">{p.user?.name}</Typography>
                            <Typography variant="caption" color="text.secondary" fontSize="0.7rem">{p.user?.email}</Typography>
                          </Box>
                        </Stack>
                        <Stack alignItems="flex-end" gap={0.5}>
                          <RoleBadge role={p.role} />
                          {p.signedAt && (
                            <Chip label="Signed" size="small" color="success" sx={{ fontSize: '0.65rem' }} />
                          )}
                        </Stack>
                      </Stack>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TransactionDetailPage;
