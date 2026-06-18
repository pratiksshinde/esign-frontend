import React, { useState } from 'react';
import {
  Box, Card, Typography, Button, Stack, TextField, InputAdornment,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, MenuItem, Select, FormControl, InputLabel, Chip,
  IconButton, Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { transactionsApi } from '@/api';
import { TransactionStatusChip } from '@/components/common/StatusChip';
import { PageLoader, ErrorState, EmptyState } from '@/components/common/LoadingStates';
import { useAuthStore } from '@/store/authStore';
import { TransactionStatus } from '@/types';
import { format } from 'date-fns';
import { useDebounce } from '@/hooks/useDebounce';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'buyer_agent_signing', label: 'Buyer Agent Signing' },
  { value: 'buyer_signing', label: 'Buyer Signing' },
  { value: 'seller_agent_signing', label: 'Seller Agent Signing' },
  { value: 'awaiting_seller_email', label: 'Awaiting Seller Email' },
  { value: 'seller_signing', label: 'Seller Signing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const TransactionsListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const debouncedSearch = useDebounce(search, 300);
  const canCreate = user?.role === 'buyer_agent' || user?.role === 'admin';

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['transactions', { page, rowsPerPage, status, search: debouncedSearch }],
    queryFn: () => transactionsApi.list({
      page: page + 1,
      limit: rowsPerPage,
      status: status || undefined,
    }),
  });

  const transactions = data?.data ?? [];
  const total = data?.total ?? 0;

  // client-side search filter
  const filtered = debouncedSearch
    ? transactions.filter(
        (t) =>
          t.propertyAddress.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          t.buyerName.toLowerCase().includes(debouncedSearch.toLowerCase())
      )
    : transactions;

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h2">Transactions</Typography>
          <Typography variant="body2" color="text.secondary">
            {total} total transaction{total !== 1 ? 's' : ''}
          </Typography>
        </Box>
        {canCreate && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/transactions/new')}
          >
            New Transaction
          </Button>
        )}
      </Stack>

      {/* Filters */}
      <Card sx={{ mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} p={2} alignItems="center">
          <TextField
            placeholder="Search by address or buyer…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ flex: 1 }}
          />
          <FormControl sx={{ minWidth: 200 }} size="small">
            <InputLabel>Status</InputLabel>
            <Select
              value={status}
              label="Status"
              onChange={(e) => { setStatus(e.target.value); setPage(0); }}
              startAdornment={<FilterListIcon fontSize="small" sx={{ mr: 1, color: 'action.active' }} />}
            >
              {STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          {(search || status) && (
            <Chip
              label="Clear filters"
              size="small"
              onDelete={() => { setSearch(''); setStatus(''); }}
            />
          )}
        </Stack>
      </Card>

      {/* Table */}
      <Card>
        {filtered.length === 0 ? (
          <EmptyState
            title="No transactions found"
            description={
              canCreate
                ? 'Create your first transaction to get started.'
                : 'No transactions have been assigned to you yet.'
            }
            action={canCreate ? { label: 'Create Transaction', onClick: () => navigate('/transactions/new') } : undefined}
          />
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Property Address</TableCell>
                    <TableCell>Buyer</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Step</TableCell>
                    <TableCell>Documents</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((tx) => (
                    <TableRow key={tx.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/transactions/${tx.id}`)}>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 220 }}>
                          {tx.propertyAddress}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight={500}>{tx.buyerName}</Typography>
                          <Typography variant="caption" color="text.secondary">{tx.buyerEmail}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <TransactionStatusChip status={tx.status as TransactionStatus} />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={`Step ${tx.currentSigningStep} / 4`}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.72rem' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{tx.documents?.length ?? 0} doc(s)</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {format(new Date(tx.createdAt), 'MMM d, yyyy')}
                        </Typography>
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Tooltip title="View Details">
                          <IconButton size="small" onClick={() => navigate(`/transactions/${tx.id}`)}>
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={total}
              page={page}
              onPageChange={(_, p) => setPage(p)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0); }}
              rowsPerPageOptions={[5, 10, 25, 50]}
            />
          </>
        )}
      </Card>
    </Box>
  );
};

export default TransactionsListPage;
