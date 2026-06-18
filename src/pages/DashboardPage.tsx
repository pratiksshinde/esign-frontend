import React from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Stack, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Avatar, LinearProgress,
} from '@mui/material';
import ArticleIcon from '@mui/icons-material/Article';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AddIcon from '@mui/icons-material/Add';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { transactionsApi } from '@/api';
import { TransactionStatusChip } from '@/components/common/StatusChip';
import { PageLoader, ErrorState } from '@/components/common/LoadingStates';
import { useAuthStore } from '@/store/authStore';
import { Transaction, TransactionStatus } from '@/types';
import { format } from 'date-fns';

// ─── Stat Card ───────────────────────────────────────────────────────────────

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  bgcolor: string;
  subtitle?: string;
  trend?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, bgcolor, subtitle, trend }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: 3 }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em">
            {title}
          </Typography>
          <Typography variant="h3" fontWeight={700} mt={0.5} color="text.primary">
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary" mt={0.5} display="block">
              {subtitle}
            </Typography>
          )}
          {trend && (
            <Stack direction="row" alignItems="center" gap={0.5} mt={1}>
              <TrendingUpIcon sx={{ fontSize: 14, color: 'success.main' }} />
              <Typography variant="caption" color="success.main" fontWeight={600}>{trend}</Typography>
            </Stack>
          )}
        </Box>
        <Avatar sx={{ bgcolor, width: 48, height: 48 }}>
          <Box sx={{ color }}>{icon}</Box>
        </Avatar>
      </Stack>
    </CardContent>
  </Card>
);

// ─── Signing progress stepper ─────────────────────────────────────────────────

const STEPS = ['Buyer Agent', 'Buyer', 'Seller Agent', 'Seller'];

const SigningProgress: React.FC<{ step: number }> = ({ step }) => (
  <Box>
    <LinearProgress
      variant="determinate"
      value={(step / 4) * 100}
      sx={{ height: 6, borderRadius: 3, bgcolor: 'grey.100', '& .MuiLinearProgress-bar': { borderRadius: 3 } }}
    />
    <Stack direction="row" justifyContent="space-between" mt={0.5}>
      {STEPS.map((s, i) => (
        <Typography key={s} variant="caption" color={i < step ? 'success.main' : 'text.disabled'} fontSize="0.65rem">
          {s}
        </Typography>
      ))}
    </Stack>
  </Box>
);

// ─── Dashboard Page ───────────────────────────────────────────────────────────

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['transactions', 'dashboard'],
    queryFn: () => transactionsApi.list({ limit: 10, page: 1 }),
  });

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const transactions = data?.data ?? [];

  const countByStatus = (statuses: TransactionStatus[]) =>
    transactions.filter((t) => statuses.includes(t.status)).length;

  const totalCount = data?.total ?? 0;
  const activeCount = countByStatus([
    'buyer_agent_signing', 'buyer_signing', 'seller_agent_signing',
    'awaiting_seller_email', 'seller_signing',
  ]);
  const completedCount = countByStatus(['completed']);
  const draftCount = countByStatus(['draft']);

  const canCreate = user?.role === 'buyer_agent' || user?.role === 'admin';

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={3}>
        <Box>
          <Typography variant="h2" fontWeight={700}>
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Here's what's happening with your transactions today.
          </Typography>
        </Box>
        {canCreate && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/transactions/new')}
            sx={{ flexShrink: 0 }}
          >
            New Transaction
          </Button>
        )}
      </Stack>

      {/* Stats */}
      <Grid container spacing={2.5} mb={4}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Total Transactions"
            value={totalCount}
            icon={<ArticleIcon />}
            color="#1B2D5B"
            bgcolor="rgba(27,45,91,0.1)"
            subtitle="All time"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Active"
            value={activeCount}
            icon={<PendingIcon />}
            color="#1565C0"
            bgcolor="rgba(21,101,192,0.1)"
            subtitle="In progress"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Completed"
            value={completedCount}
            icon={<CheckCircleIcon />}
            color="#2E7D52"
            bgcolor="rgba(46,125,82,0.1)"
            subtitle="Fully signed"
            trend="+12% this month"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Drafts"
            value={draftCount}
            icon={<ArticleIcon />}
            color="#C9993A"
            bgcolor="rgba(201,153,58,0.1)"
            subtitle="Awaiting submission"
          />
        </Grid>
      </Grid>

      {/* Recent Transactions */}
      <Card>
        <Box sx={{ px: 3, pt: 3, pb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5">Recent Transactions</Typography>
          <Button size="small" onClick={() => navigate('/transactions')}>
            View All
          </Button>
        </Box>

        {transactions.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">No transactions yet.</Typography>
            {canCreate && (
              <Button variant="contained" startIcon={<AddIcon />} sx={{ mt: 2 }} onClick={() => navigate('/transactions/new')}>
                Create First Transaction
              </Button>
            )}
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Property</TableCell>
                  <TableCell>Buyer</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Signing Progress</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.map((tx: Transaction) => (
                  <TableRow key={tx.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 200 }}>
                        {tx.propertyAddress}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{tx.buyerName}</Typography>
                    </TableCell>
                    <TableCell>
                      <TransactionStatusChip status={tx.status} />
                    </TableCell>
                    <TableCell sx={{ minWidth: 160 }}>
                      <SigningProgress step={tx.currentSigningStep} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {format(new Date(tx.createdAt), 'MMM d, yyyy')}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/transactions/${tx.id}`)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
};

export default DashboardPage;
