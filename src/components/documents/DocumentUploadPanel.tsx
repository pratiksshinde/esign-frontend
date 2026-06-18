import React, { useCallback, useEffect, useState } from 'react';
import {
  Box, Stack, Typography, Button, Card, CardContent, IconButton,
  Tooltip, LinearProgress, Alert, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import LabelIcon from '@mui/icons-material/Label';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDropzone } from 'react-dropzone';
import { documentsApi } from '@/api';
import { Document } from '@/types';
import { DocumentStatusChip } from '@/components/common/StatusChip';
import { PdfTagDesigner } from './pdf-designer/PdfTagDesigner';
import { PlacedTag } from '@/types';

interface DocumentUploadPanelProps {
  transactionId: string;
  documents: Document[];
  canUpload: boolean;
  canPlaceTags: boolean;
}

// ─── Tag Designer Dialog ──────────────────────────────────────────────────────

interface TagDesignerDialogProps {
  open: boolean;
  document: Document | null;
  onClose: () => void;
}

const TagDesignerDialog: React.FC<TagDesignerDialogProps> = ({ open, document, onClose }) => {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fileData, setFileData] = useState<ArrayBuffer | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !document) {
      setFileData(null);
      setFileError(null);
      return;
    }

    let active = true;

    setFileData(null);
    setFileError(null);

    documentsApi
      .getFileArrayBuffer(document.id)
      .then((data) => {
        if (active) setFileData(data);
      })
      .catch((err: any) => {
        if (active) setFileError(err?.response?.data?.message ?? 'Failed to load PDF.');
      });

    return () => {
      active = false;
    };
  }, [open, document]);

  const handleSave = async (tags: PlacedTag[]) => {
    if (!document) return;
    setSaving(true);
    setSaveError(null);
    try {
      await documentsApi.saveTags(
        document.id,
        tags.map(({ id: _id, ...rest }) => rest)
      );
      queryClient.invalidateQueries({ queryKey: ['transaction'] });
      onClose();
    } catch (err: any) {
      setSaveError(err?.response?.data?.message ?? 'Failed to save tags.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth={false} fullWidth
      PaperProps={{ sx: { width: '95vw', height: '92vh', maxWidth: '95vw', m: 1 } }}
    >
      <DialogTitle sx={{ borderBottom: '1px solid', borderColor: 'divider', py: 1.5 }}>
        <Stack direction="row" alignItems="center" gap={1}>
          <LabelIcon color="primary" />
          <Typography fontWeight={600}>Tag Designer — {document?.name}</Typography>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ p: 2, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {saveError && <Alert severity="error" sx={{ mb: 1 }}>{saveError}</Alert>}
        {fileError && <Alert severity="error" sx={{ mb: 1 }}>{fileError}</Alert>}
        {document && !fileData && !fileError && <LinearProgress sx={{ mb: 1 }} />}
        {document && fileData && (
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            <PdfTagDesigner
              fileData={fileData}
              initialTags={document.tags.map((t) => ({
                id: t.id,
                type: t.type,
                assignedRole: t.assignedRole,
                pageNumber: t.pageNumber,
                x: t.x,
                y: t.y,
                width: t.width,
                height: t.height,
                label: t.label,
                required: t.required,
              }))}
              onSave={handleSave}
              saving={saving}
            />
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

// ─── Document Card ────────────────────────────────────────────────────────────

interface DocumentCardProps {
  doc: Document;
  canPlaceTags: boolean;
  onDelete: (id: string) => void;
  onOpenTags: (doc: Document) => void;
  onPreview: (id: string) => void;
}

const DocumentCard: React.FC<DocumentCardProps> = ({ doc, canPlaceTags, onDelete, onOpenTags, onPreview }) => (
  <Card variant="outlined" sx={{ borderRadius: 2 }}>
    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
      <Stack direction="row" alignItems="flex-start" gap={1.5}>
        <PictureAsPdfIcon sx={{ color: '#C62828', fontSize: 32, flexShrink: 0, mt: 0.25 }} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600} noWrap>{doc.name}</Typography>
          <Stack direction="row" gap={0.75} mt={0.5} flexWrap="wrap">
            <DocumentStatusChip status={doc.status} />
            <Chip
              label={doc.type === 'standard' ? 'Standard' : 'Transaction-Specific'}
              size="small"
              variant="outlined"
              sx={{ fontSize: '0.7rem' }}
            />
            {doc.tags?.length > 0 && (
              <Chip label={`${doc.tags.length} tags`} size="small" color="info" />
            )}
          </Stack>
        </Box>
        <Stack direction="row" gap={0.5}>
          {canPlaceTags && doc.type === 'transaction_specific' && (
            <Tooltip title="Place Sign Tags">
              <IconButton size="small" color="primary" onClick={() => onOpenTags(doc)}>
                <LabelIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Preview">
            <IconButton size="small" onClick={() => onPreview(doc.id)}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          {canPlaceTags && (
            <Tooltip title="Delete Document">
              <IconButton size="small" color="error" onClick={() => onDelete(doc.id)}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      </Stack>
    </CardContent>
  </Card>
);

// ─── Main Panel ───────────────────────────────────────────────────────────────

export const DocumentUploadPanel: React.FC<DocumentUploadPanelProps> = ({
  transactionId, documents, canUpload, canPlaceTags,
}) => {
  const queryClient = useQueryClient();
  const [tagDesignerDoc, setTagDesignerDoc] = useState<Document | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadMutation = useMutation({
    mutationFn: ({ file }: { file: File }) => documentsApi.upload(transactionId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', transactionId] });
      setUploadError(null);
    },
    onError: (err: any) => {
      setUploadError(err?.response?.data?.message ?? 'Upload failed. Please try again.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['transaction', transactionId] }),
  });

  const handlePreview = async (id: string) => {
    try {
      const url = await documentsApi.getFileBlobUrl(id);
      window.open(url, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err: any) {
      setUploadError(err?.response?.data?.message ?? 'Failed to open PDF preview.');
    }
  };

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setUploadError(null);
      acceptedFiles.forEach((file) => uploadMutation.mutate({ file }));
    },
    [uploadMutation]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    disabled: !canUpload || uploadMutation.isPending,
    multiple: true,
  });

  return (
    <Box>
      {uploadError && <Alert severity="error" sx={{ mb: 2 }}>{uploadError}</Alert>}

      {/* Upload Zone */}
      {canUpload && (
        <Box
          {...getRootProps()}
          sx={{
            border: '2px dashed',
            borderColor: isDragActive ? 'primary.main' : 'divider',
            borderRadius: 2,
            p: 3,
            textAlign: 'center',
            cursor: 'pointer',
            bgcolor: isDragActive ? 'rgba(27,45,91,0.04)' : 'background.default',
            transition: 'all 0.2s',
            mb: 3,
            '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(27,45,91,0.04)' },
          }}
        >
          <input {...getInputProps()} />
          <UploadFileIcon sx={{ fontSize: 40, color: isDragActive ? 'primary.main' : 'text.disabled', mb: 1 }} />
          <Typography variant="body2" fontWeight={600} color={isDragActive ? 'primary.main' : 'text.secondary'}>
            {isDragActive ? 'Drop PDFs here…' : 'Drag & drop PDF documents here'}
          </Typography>
          <Typography variant="caption" color="text.disabled">
            or click to browse — PDF only
          </Typography>
          {uploadMutation.isPending && <LinearProgress sx={{ mt: 2, borderRadius: 1 }} />}
        </Box>
      )}

      {/* Document List */}
      {documents.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <PictureAsPdfIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
          <Typography color="text.secondary" variant="body2">No documents uploaded yet.</Typography>
        </Box>
      ) : (
        <Stack gap={1.5}>
          {documents.map((doc) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              canPlaceTags={canPlaceTags}
              onDelete={(id) => deleteMutation.mutate(id)}
              onOpenTags={(d) => setTagDesignerDoc(d)}
              onPreview={handlePreview}
            />
          ))}
        </Stack>
      )}

      {/* Tag Designer Dialog */}
      <TagDesignerDialog
        open={!!tagDesignerDoc}
        document={tagDesignerDoc}
        onClose={() => setTagDesignerDoc(null)}
      />
    </Box>
  );
};
