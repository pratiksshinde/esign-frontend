import React, { useState } from 'react';
import {
  Box, Card, Typography, Button, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Tooltip, Dialog,
  DialogTitle, DialogContent, DialogActions, TextField, MenuItem,
  Select, FormControl, InputLabel, Alert, CircularProgress, Avatar,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api';
import { User, Role } from '@/types';
import { RoleBadge } from '@/components/common/RoleBadge';
import { PageLoader, ErrorState, EmptyState } from '@/components/common/LoadingStates';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { format } from 'date-fns';

const ROLES: { value: Role; label: string }[] = [
  { value: 'admin',        label: 'Admin' },
  { value: 'buyer_agent',  label: 'Buyer Agent' },
  { value: 'buyer',        label: 'Buyer' },
  { value: 'seller_agent', label: 'Seller Agent' },
  { value: 'seller',       label: 'Seller' },
];

const userSchema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Enter a valid email'),
  role:     z.enum(['admin', 'buyer_agent', 'buyer', 'seller_agent', 'seller']),
  password: z.string().min(8, 'Minimum 8 characters').optional().or(z.literal('')),
});
type UserForm = z.infer<typeof userSchema>;

// ─── User Dialog ──────────────────────────────────────────────────────────────

interface UserDialogProps {
  open: boolean;
  editUser: User | null;
  onClose: () => void;
}

const UserDialog: React.FC<UserDialogProps> = ({ open, editUser, onClose }) => {
  const queryClient = useQueryClient();
  const [apiError, setApiError] = useState<string | null>(null);
  const isEdit = !!editUser;

  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: editUser?.name ?? '',
      email: editUser?.email ?? '',
      role: editUser?.role ?? 'buyer',
      password: '',
    },
  });

  React.useEffect(() => {
    if (open) {
      reset({
        name: editUser?.name ?? '',
        email: editUser?.email ?? '',
        role: editUser?.role ?? 'buyer',
        password: '',
      });
      setApiError(null);
    }
  }, [open, editUser, reset]);

  const createMutation = useMutation({
    mutationFn: (data: UserForm) => usersApi.create(data as any),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['users'] }); onClose(); },
    onError: (err: any) => setApiError(err?.response?.data?.message ?? 'Failed to create user.'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: UserForm) => usersApi.update(editUser!.id, data as any),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['users'] }); onClose(); },
    onError: (err: any) => setApiError(err?.response?.data?.message ?? 'Failed to update user.'),
  });

  const onSubmit = (data: UserForm) => {
    setApiError(null);
    if (isEdit) updateMutation.mutate(data);
    else createMutation.mutate(data);
  };

  const loading = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isEdit ? 'Edit User' : 'Create New User'}</DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}
        <form id="user-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack gap={2.5} mt={0.5}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField {...field} label="Full Name *" fullWidth error={!!errors.name} helperText={errors.name?.message} />
              )}
            />
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField {...field} label="Email *" type="email" fullWidth error={!!errors.email} helperText={errors.email?.message} />
              )}
            />
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small">
                  <InputLabel>Role *</InputLabel>
                  <Select {...field} label="Role *">
                    {ROLES.map((r) => (
                      <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={isEdit ? 'New Password (leave blank to keep)' : 'Password *'}
                  type="password"
                  fullWidth
                  error={!!errors.password}
                  helperText={errors.password?.message}
                />
              )}
            />
          </Stack>
        </form>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading}>Cancel</Button>
        <Button
          form="user-form"
          type="submit"
          variant="contained"
          disabled={loading || isSubmitting}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {isEdit ? 'Save Changes' : 'Create User'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

const UsersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);

  const { data: users = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.list,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => usersApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['users'] }); setDeleteUser(null); },
  });

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h2">Users</Typography>
          <Typography variant="body2" color="text.secondary">{users.length} registered user(s)</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEditUser(null); setDialogOpen(true); }}>
          Add User
        </Button>
      </Stack>

      <Card>
        {users.length === 0 ? (
          <EmptyState
            title="No users yet"
            action={{ label: 'Add First User', onClick: () => setDialogOpen(true) }}
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell>
                      <Stack direction="row" alignItems="center" gap={1.5}>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: '0.8rem' }}>
                          {u.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Typography variant="body2" fontWeight={600}>{u.name}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">{u.email}</Typography>
                    </TableCell>
                    <TableCell><RoleBadge role={u.role} /></TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {format(new Date(u.createdAt), 'MMM d, yyyy')}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" justifyContent="flex-end" gap={0.5}>
                        <Tooltip title="Edit">
                          <IconButton size="small" onClick={() => { setEditUser(u); setDialogOpen(true); }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton size="small" color="error" onClick={() => setDeleteUser(u)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <UserDialog
        open={dialogOpen}
        editUser={editUser}
        onClose={() => { setDialogOpen(false); setEditUser(null); }}
      />

      <ConfirmDialog
        open={!!deleteUser}
        title="Delete User"
        message={`Are you sure you want to delete "${deleteUser?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteUser && deleteMutation.mutate(deleteUser.id)}
        onCancel={() => setDeleteUser(null)}
      />
    </Box>
  );
};

export default UsersPage;
