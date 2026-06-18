import React, { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, IconButton, Alert, CircularProgress, Stack,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/api';
import { useAuthStore } from '@/store/authStore';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { control, handleSubmit, formState: { isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    try {
      const res = await authApi.login(data);
      setUser(res.user);
      navigate('/');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Invalid email or password');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1B2D5B 0%, #111D3A 50%, #0A1226 100%)',
        p: 2,
      }}
    >
      {/* Background accent */}
      <Box
        sx={{
          position: 'fixed', top: '-20%', right: '-10%',
          width: 600, height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(201,153,58,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <Card sx={{ width: '100%', maxWidth: 420, borderRadius: 4, boxShadow: '0 32px 64px rgba(0,0,0,0.4)' }}>
        <CardContent sx={{ p: 4 }}>
          {/* Logo */}
          <Stack alignItems="center" mb={4}>
            <Box
              sx={{
                width: 60, height: 60, borderRadius: '50%',
                bgcolor: '#1B2D5B', display: 'flex', alignItems: 'center', justifyContent: 'center',
                mb: 2, boxShadow: '0 4px 20px rgba(27,45,91,0.4)',
              }}
            >
              <HomeWorkIcon sx={{ color: '#C9993A', fontSize: 30 }} />
            </Box>
            <Typography variant="h4" fontWeight={700} color="primary.main" letterSpacing="-0.02em">
              ContractSign
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Real Estate E-Sign Platform
            </Typography>
          </Stack>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2.5}>
              <Controller
                name="email"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Email Address"
                    type="email"
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    autoComplete="email"
                    autoFocus
                  />
                )}
              />

              <Controller
                name="password"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Password"
                    type={showPass ? 'text' : 'password'}
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    autoComplete="current-password"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setShowPass((s) => !s)}>
                            {showPass ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={isSubmitting}
                startIcon={
                  isSubmitting
                    ? <CircularProgress size={18} color="inherit" />
                    : <LockOutlinedIcon />
                }
                sx={{ mt: 1, py: 1.4 }}
              >
                {isSubmitting ? 'Signing in…' : 'Sign In'}
              </Button>
            </Stack>
          </form>

          <Typography variant="caption" color="text.disabled" display="block" textAlign="center" mt={3}>
            © {new Date().getFullYear()} ContractSign. All rights reserved.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;
