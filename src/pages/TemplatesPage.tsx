import React from 'react';
import {
  Box, Card, Typography, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Alert,
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api';
import { Template } from '@/types';
import { PageLoader, ErrorState, EmptyState } from '@/components/common/LoadingStates';
import { format } from 'date-fns';

const fetchTemplates = async (): Promise<Template[]> => {
  const res = await apiClient.get<Template[]>('/templates');
  return res.data;
};

const TemplatesPage: React.FC = () => {
  const { data: templates = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['templates'],
    queryFn: fetchTemplates,
  });

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h2">Document Templates</Typography>
          <Typography variant="body2" color="text.secondary">
            Standard documents linked to Docuseal sign templates
          </Typography>
        </Box>
      </Stack>

      <Alert severity="info" sx={{ mb: 3 }}>
        Standard templates are pre-configured with Docuseal sign fields. Transaction-specific documents
        can be uploaded and customized per transaction via the PDF Tag Designer.
      </Alert>

      <Card>
        {templates.length === 0 ? (
          <EmptyState
            icon={<DescriptionIcon sx={{ fontSize: 64 }} />}
            title="No templates configured"
            description="Contact your administrator to configure standard document templates."
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Template Name</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Docuseal ID</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {templates.map((t) => (
                  <TableRow key={t.id} hover>
                    <TableCell>
                      <Stack direction="row" alignItems="center" gap={1}>
                        <DescriptionIcon fontSize="small" color="action" />
                        <Typography variant="body2" fontWeight={600}>{t.name}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">{t.description ?? '—'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" fontFamily="monospace" color="text.secondary">
                        {t.docusealTemplateId ?? '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={t.isActive ? 'Active' : 'Inactive'}
                        color={t.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {format(new Date(t.createdAt), 'MMM d, yyyy')}
                      </Typography>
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

export default TemplatesPage;
