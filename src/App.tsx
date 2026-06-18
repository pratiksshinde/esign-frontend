import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { theme } from './theme';
import { AppLayout } from './components/common/AppLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { PageLoader } from './components/common/LoadingStates';

// Lazy load pages
const LoginPage            = lazy(() => import('./pages/LoginPage'));
const DashboardPage        = lazy(() => import('./pages/DashboardPage'));
const TransactionsListPage = lazy(() => import('./pages/TransactionsListPage'));
const CreateTransactionPage= lazy(() => import('./pages/CreateTransactionPage'));
const TransactionDetailPage= lazy(() => import('./pages/TransactionDetailPage'));
const UsersPage            = lazy(() => import('./pages/UsersPage'));
const TemplatesPage        = lazy(() => import('./pages/TemplatesPage'));
const AuditLogsPage        = lazy(() => import('./pages/AuditLogsPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route index element={<DashboardPage />} />

                {/* Transactions — all roles */}
                <Route path="transactions">
                  <Route index element={<TransactionsListPage />} />
                  <Route path="new" element={
                    <ProtectedRoute allowedRoles={['admin', 'buyer_agent']} />
                  }>
                    <Route index element={<CreateTransactionPage />} />
                  </Route>
                  <Route path=":id" element={<TransactionDetailPage />} />
                </Route>

                {/* Templates — buyer_agent + admin */}
                <Route element={<ProtectedRoute allowedRoles={['admin', 'buyer_agent']} />}>
                  <Route path="templates" element={<TemplatesPage />} />
                </Route>

                {/* Admin only */}
                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                  <Route path="users" element={<UsersPage />} />
                  <Route path="audit" element={<AuditLogsPage />} />
                </Route>
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
