import React from 'react';
import {
  Box, Card, Typography, Stack, Avatar, Paper, CircularProgress, Alert,
} from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api';
import { AuditLog } from '@/types';
import { EmptyState } from '@/components/common/LoadingStates';
import { format } from 'date-fns';

const fetchAllAuditLogs = async (): Promise<AuditLog[]> => {
  const res = await apiClient.get<AuditLog[]>('/audit');
  return res.data;
};

const AuditLogsPage: React.FC = () => {
  const { data: logs = [], isLoading, isError } = useQuery({
    queryKey: ['audit', 'all'],
    queryFn: fetchAllAuditLogs,
  });

  return (
    <Box>
      <Stack direction="row" alignItems="center" gap={1.5} mb={3}>
        <HistoryIcon color="primary" />
        <Box>
          <Typography variant="h2">Audit Logs</Typography>
          <Typography variant="body2" color="text.secondary">Complete activity history across all transactions</Typography>
        </Box>
      </Stack>

      {isLoading && (
        <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
      )}
      {isError && (
        <Alert severity="error">Failed to load audit logs.</Alert>
      )}

      {!isLoading && !isError && (
        <Card sx={{ p: 2 }}>
          {logs.length === 0 ? (
            <EmptyState title="No audit entries" description="System activity will appear here." />
          ) : (
            <Stack gap={1.5}>
              {logs.map((log) => (
                <Paper key={log.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Stack direction="row" gap={2} alignItems="flex-start">
                    <Avatar sx={{ bgcolor: 'primary.main', width: 34, height: 34, fontSize: '0.8rem', flexShrink: 0 }}>
                      {log.user?.name?.charAt(0) ?? '?'}
                    </Avatar>
                    <Box flex={1}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1}>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>{log.action}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {log.user?.name ?? 'Unknown'} · {log.user?.email}
                            {log.transactionId && ` · TX: ${log.transactionId.slice(0, 8)}…`}
                          </Typography>
                        </Box>
                        <Typography variant="caption" color="text.secondary" flexShrink={0}>
                          {format(new Date(log.createdAt), 'MMM d, yyyy HH:mm:ss')}
                        </Typography>
                      </Stack>
                      {log.details && Object.keys(log.details).length > 0 && (
                        <Box sx={{ mt: 0.75, p: 1, bgcolor: 'grey.50', borderRadius: 1, overflowX: 'auto' }}>
                          <Typography variant="caption" sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                            {JSON.stringify(log.details, null, 2)}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </Card>
      )}
    </Box>
  );
};

export default AuditLogsPage;
