import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Box, Stack, Typography, Button, IconButton, Tooltip, Select,
  MenuItem, FormControl, InputLabel, Paper, Chip, Divider,
  CircularProgress, Alert, TextField,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawIcon from '@mui/icons-material/Draw';
import EditIcon from '@mui/icons-material/Edit';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import SaveIcon from '@mui/icons-material/Save';
import { PlacedTag, TagType, Role } from '@/types';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

// ─── Tag Config ───────────────────────────────────────────────────────────────

const TAG_CONFIG: Record<TagType, { label: string; icon: React.ReactNode; color: string; bgcolor: string; defaultW: number; defaultH: number }> = {
  signature: { label: 'Signature', icon: <DrawIcon fontSize="small" />,        color: '#1B2D5B', bgcolor: 'rgba(27,45,91,0.12)',   defaultW: 18, defaultH: 5  },
  initials:  { label: 'Initials',  icon: <EditIcon fontSize="small" />,        color: '#1565C0', bgcolor: 'rgba(21,101,192,0.12)', defaultW: 8,  defaultH: 5  },
  date:      { label: 'Date',      icon: <CalendarTodayIcon fontSize="small" />, color: '#2E7D52', bgcolor: 'rgba(46,125,82,0.12)', defaultW: 12, defaultH: 4  },
  text:      { label: 'Text',      icon: <TextFieldsIcon fontSize="small" />,  color: '#C9993A', bgcolor: 'rgba(201,153,58,0.12)', defaultW: 15, defaultH: 4  },
  checkbox:  { label: 'Checkbox',  icon: <CheckBoxIcon fontSize="small" />,    color: '#7B1FA2', bgcolor: 'rgba(123,31,162,0.12)', defaultW: 4,  defaultH: 4  },
};

const ROLES: Role[] = ['buyer_agent', 'buyer', 'seller_agent', 'seller'];
const ROLE_COLORS: Record<Role, string> = {
  admin: '#888',
  buyer_agent: '#1B2D5B',
  buyer: '#2E7D52',
  seller_agent: '#C9993A',
  seller: '#C62828',
};
const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  buyer_agent: 'Buyer Agent',
  buyer: 'Buyer',
  seller_agent: 'Seller Agent',
  seller: 'Seller',
};

// ─── Types ────────────────────────────────────────────────────────────────────

interface DragState {
  tagId: string;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
}

interface ResizeState {
  tagId: string;
  startX: number;
  startY: number;
  origW: number;
  origH: number;
}

interface PdfPage {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

// ─── Tag Overlay ──────────────────────────────────────────────────────────────

interface TagOverlayProps {
  tag: PlacedTag;
  pageWidth: number;
  pageHeight: number;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDragStart: (e: React.MouseEvent, tagId: string) => void;
  onResizeStart: (e: React.MouseEvent, tagId: string) => void;
}

const TagOverlay: React.FC<TagOverlayProps> = ({
  tag, pageWidth, pageHeight, selected, onSelect, onDelete, onDragStart, onResizeStart,
}) => {
  const cfg = TAG_CONFIG[tag.type];
  const roleColor = ROLE_COLORS[tag.assignedRole] ?? '#888';

  const style: React.CSSProperties = {
    position: 'absolute',
    left: `${tag.x}%`,
    top: `${tag.y}%`,
    width: `${tag.width}%`,
    height: `${tag.height}%`,
    border: `2px solid ${selected ? roleColor : cfg.color}`,
    backgroundColor: cfg.bgcolor,
    borderRadius: 4,
    cursor: 'move',
    userSelect: 'none',
    boxShadow: selected ? `0 0 0 2px ${roleColor}40` : 'none',
    zIndex: selected ? 10 : 5,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  };

  return (
    <Box
      sx={style}
      onMouseDown={(e) => { e.stopPropagation(); onSelect(); onDragStart(e, tag.id); }}
    >
      <Stack alignItems="center" gap={0.25} sx={{ pointerEvents: 'none', px: 0.5 }}>
        <Box sx={{ color: cfg.color, display: 'flex', alignItems: 'center' }}>{cfg.icon}</Box>
        <Typography sx={{ fontSize: '0.55rem', fontWeight: 700, color: cfg.color, lineHeight: 1, textAlign: 'center' }} noWrap>
          {cfg.label}
        </Typography>
        <Typography sx={{ fontSize: '0.5rem', color: roleColor, fontWeight: 600, lineHeight: 1 }} noWrap>
          {ROLE_LABELS[tag.assignedRole]}
        </Typography>
      </Stack>

      {selected && (
        <>
          {/* Delete button */}
          <Box
            sx={{
              position: 'absolute', top: -12, right: -12, zIndex: 20,
              bgcolor: 'error.main', borderRadius: '50%', width: 20, height: 20,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', pointerEvents: 'all',
            }}
            onMouseDown={(e) => { e.stopPropagation(); onDelete(); }}
          >
            <DeleteIcon sx={{ fontSize: 12, color: '#fff' }} />
          </Box>
          {/* Resize handle */}
          <Box
            sx={{
              position: 'absolute', bottom: -4, right: -4, zIndex: 20,
              width: 10, height: 10, bgcolor: roleColor, borderRadius: 1,
              cursor: 'se-resize', pointerEvents: 'all',
            }}
            onMouseDown={(e) => { e.stopPropagation(); onResizeStart(e, tag.id); }}
          />
        </>
      )}
    </Box>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

interface PdfTagDesignerProps {
  fileData: ArrayBuffer;
  initialTags?: PlacedTag[];
  onSave: (tags: PlacedTag[]) => Promise<void>;
  saving?: boolean;
}

export const PdfTagDesigner: React.FC<PdfTagDesignerProps> = ({
  fileData, initialTags = [], onSave, saving = false,
}) => {
  const [pages, setPages] = useState<PdfPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tags, setTags] = useState<PlacedTag[]>(initialTags);
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<TagType>('signature');
  const [activeRole, setActiveRole] = useState<Role>('buyer');
  const [activeLabel, setActiveLabel] = useState('');
  const [currentPage, setCurrentPage] = useState(0);

  const dragRef = useRef<DragState | null>(null);
  const resizeRef = useRef<ResizeState | null>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  // ─── Load PDF ───────────────────────────────────────────────────────────────

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const loadPdf = async () => {
      try {
        const pdfBytes = new Uint8Array(fileData.slice(0));
        const pdf = await pdfjsLib.getDocument({ data: pdfBytes }).promise;
        const rendered: PdfPage[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext('2d')!;
          await page.render({ canvasContext: ctx, viewport }).promise;
          rendered.push({ canvas, width: viewport.width, height: viewport.height });
        }

        if (!cancelled) {
          setPages(rendered);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Unknown PDF.js error';
          setError(`Failed to load PDF. ${message}`);
          setLoading(false);
        }
      }
    };

    loadPdf();
    return () => { cancelled = true; };
  }, [fileData]);

  // ─── Canvas rendering ────────────────────────────────────────────────────────

  useEffect(() => {
    pages.forEach((page, i) => {
      const container = pageRefs.current[i];
      if (!container) return;
      const existing = container.querySelector('canvas');
      if (!existing) container.appendChild(page.canvas);
    });
  }, [pages]);

  // ─── Place tag on click ──────────────────────────────────────────────────────

  const handlePageClick = useCallback((e: React.MouseEvent<HTMLDivElement>, pageIndex: number) => {
    if (dragRef.current || resizeRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    const cfg = TAG_CONFIG[activeTool];

    const newTag: PlacedTag = {
      id: `tag-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: activeTool,
      assignedRole: activeRole,
      pageNumber: pageIndex + 1,
      x: Math.min(xPct - cfg.defaultW / 2, 100 - cfg.defaultW),
      y: Math.min(yPct - cfg.defaultH / 2, 100 - cfg.defaultH),
      width: cfg.defaultW,
      height: cfg.defaultH,
      label: activeLabel || undefined,
      required: true,
    };

    setTags((prev) => [...prev, newTag]);
    setSelectedTagId(newTag.id);
  }, [activeTool, activeRole, activeLabel]);

  // ─── Drag ────────────────────────────────────────────────────────────────────

  const handleDragStart = useCallback((e: React.MouseEvent, tagId: string) => {
    const tag = tags.find((t) => t.id === tagId);
    if (!tag) return;
    dragRef.current = { tagId, startX: e.clientX, startY: e.clientY, origX: tag.x, origY: tag.y };
    e.preventDefault();
  }, [tags]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (dragRef.current) {
      const { tagId, startX, startY, origX, origY } = dragRef.current;
      const pageEl = pageRefs.current.find((el) => {
        const t = tags.find((t) => t.id === tagId);
        return el && pageRefs.current.indexOf(el) === (t?.pageNumber ?? 1) - 1;
      });
      if (!pageEl) return;
      const rect = pageEl.getBoundingClientRect();
      const dxPct = ((e.clientX - startX) / rect.width) * 100;
      const dyPct = ((e.clientY - startY) / rect.height) * 100;
      setTags((prev) =>
        prev.map((t) =>
          t.id === tagId
            ? { ...t, x: Math.max(0, Math.min(100 - t.width, origX + dxPct)), y: Math.max(0, Math.min(100 - t.height, origY + dyPct)) }
            : t
        )
      );
    }

    if (resizeRef.current) {
      const { tagId, startX, startY, origW, origH } = resizeRef.current;
      const pageEl = pageRefs.current.find((el) => {
        const t = tags.find((t) => t.id === tagId);
        return el && pageRefs.current.indexOf(el) === (t?.pageNumber ?? 1) - 1;
      });
      if (!pageEl) return;
      const rect = pageEl.getBoundingClientRect();
      const dwPct = ((e.clientX - startX) / rect.width) * 100;
      const dhPct = ((e.clientY - startY) / rect.height) * 100;
      setTags((prev) =>
        prev.map((t) =>
          t.id === tagId
            ? { ...t, width: Math.max(4, origW + dwPct), height: Math.max(3, origH + dhPct) }
            : t
        )
      );
    }
  }, [tags]);

  const handleMouseUp = useCallback(() => {
    dragRef.current = null;
    resizeRef.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const handleResizeStart = useCallback((e: React.MouseEvent, tagId: string) => {
    const tag = tags.find((t) => t.id === tagId);
    if (!tag) return;
    resizeRef.current = { tagId, startX: e.clientX, startY: e.clientY, origW: tag.width, origH: tag.height };
    e.preventDefault();
  }, [tags]);

  const deleteTag = useCallback((tagId: string) => {
    setTags((prev) => prev.filter((t) => t.id !== tagId));
    setSelectedTagId(null);
  }, []);

  const selectedTag = tags.find((t) => t.id === selectedTagId);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <Stack alignItems="center" gap={2}>
          <CircularProgress />
          <Typography color="text.secondary">Loading PDF…</Typography>
        </Stack>
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ display: 'flex', height: '100%', gap: 2 }}>
      {/* Left Toolbar */}
      <Paper
        variant="outlined"
        sx={{ width: 220, flexShrink: 0, p: 2, display: 'flex', flexDirection: 'column', gap: 2, borderRadius: 2, height: 'fit-content', position: 'sticky', top: 16 }}
      >
        <Typography variant="h6" fontWeight={700}>Tag Tools</Typography>

        {/* Tag Type */}
        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em" display="block" mb={1}>
            Field Type
          </Typography>
          <Stack gap={0.75}>
            {(Object.keys(TAG_CONFIG) as TagType[]).map((type) => {
              const cfg = TAG_CONFIG[type];
              const active = activeTool === type;
              return (
                <Button
                  key={type}
                  size="small"
                  variant={active ? 'contained' : 'outlined'}
                  startIcon={cfg.icon}
                  onClick={() => setActiveTool(type)}
                  sx={{
                    justifyContent: 'flex-start',
                    borderColor: active ? undefined : cfg.color,
                    color: active ? undefined : cfg.color,
                  }}
                >
                  {cfg.label}
                </Button>
              );
            })}
          </Stack>
        </Box>

        <Divider />

        {/* Role */}
        <FormControl size="small">
          <InputLabel>Assign To</InputLabel>
          <Select
            value={activeRole}
            label="Assign To"
            onChange={(e) => setActiveRole(e.target.value as Role)}
          >
            {ROLES.map((r) => (
              <MenuItem key={r} value={r}>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: ROLE_COLORS[r] }} />
                  {ROLE_LABELS[r]}
                </Stack>
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Label */}
        <TextField
          size="small"
          label="Label (optional)"
          value={activeLabel}
          onChange={(e) => setActiveLabel(e.target.value)}
          placeholder="e.g. Buyer Initials"
        />

        <Divider />

        {/* Selected tag info */}
        {selectedTag && (
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em" display="block" mb={1}>
              Selected Tag
            </Typography>
            <Stack gap={0.5}>
              <Chip label={TAG_CONFIG[selectedTag.type].label} size="small" />
              <Chip
                label={ROLE_LABELS[selectedTag.assignedRole]}
                size="small"
                sx={{ bgcolor: ROLE_COLORS[selectedTag.assignedRole], color: '#fff' }}
              />
              <Typography variant="caption" color="text.secondary">
                Page {selectedTag.pageNumber} · {selectedTag.x.toFixed(1)}%, {selectedTag.y.toFixed(1)}%
              </Typography>
              <Button
                size="small"
                color="error"
                variant="outlined"
                startIcon={<DeleteIcon />}
                onClick={() => deleteTag(selectedTag.id)}
              >
                Delete
              </Button>
            </Stack>
          </Box>
        )}

        <Divider />

        {/* Stats + Save */}
        <Box>
          <Typography variant="caption" color="text.secondary">
            {tags.length} tag{tags.length !== 1 ? 's' : ''} placed
          </Typography>
          <Button
            variant="contained"
            fullWidth
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            onClick={() => onSave(tags)}
            disabled={saving || tags.length === 0}
            sx={{ mt: 1 }}
          >
            {saving ? 'Saving…' : 'Save Tags'}
          </Button>
        </Box>
      </Paper>

      {/* PDF Canvas Area */}
      <Box sx={{ flex: 1, overflow: 'auto', bgcolor: '#E8E8E8', borderRadius: 2, p: 2 }}>
        <Typography variant="caption" color="text.secondary" display="block" textAlign="center" mb={1.5}>
          Click anywhere on the page to place a <strong>{TAG_CONFIG[activeTool].label}</strong> field for <strong>{ROLE_LABELS[activeRole]}</strong>
        </Typography>
        <Stack gap={3} alignItems="center">
          {pages.map((page, pageIndex) => (
            <Box key={pageIndex}>
              <Typography variant="caption" color="text.secondary" display="block" textAlign="center" mb={0.5}>
                Page {pageIndex + 1} of {pages.length}
              </Typography>
              <Box
                sx={{
                  position: 'relative',
                  width: page.width,
                  height: page.height,
                  maxWidth: '100%',
                  cursor: 'crosshair',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                  overflow: 'hidden',
                  userSelect: 'none',
                  bgcolor: '#fff',
                }}
                ref={(el: HTMLDivElement | null) => { pageRefs.current[pageIndex] = el; }}
                onClick={(e) => handlePageClick(e, pageIndex)}
              >
                {/* Tags on this page */}
                {tags
                  .filter((t) => t.pageNumber === pageIndex + 1)
                  .map((tag) => (
                    <TagOverlay
                      key={tag.id}
                      tag={tag}
                      pageWidth={page.width}
                      pageHeight={page.height}
                      selected={selectedTagId === tag.id}
                      onSelect={() => setSelectedTagId(tag.id)}
                      onDelete={() => deleteTag(tag.id)}
                      onDragStart={handleDragStart}
                      onResizeStart={handleResizeStart}
                    />
                  ))}
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>
    </Box>
  );
};
