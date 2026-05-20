import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import { AppLayout } from './components/layout/AppLayout';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import LeadsPage from './pages/LeadsPage';
import CreateLeadPage from './pages/CreateLeadPage';
import EditLeadPage from './pages/EditLeadPage';
import LeadDetailPage from './pages/LeadDetailPage';
import NotFoundPage from './pages/NotFoundPage';
import AnalyticsPage from './pages/AnalyticsPage';

import { useAuthStore } from './store/authStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

// Redirect logged-in users away from auth pages
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useAuthStore();

  return isAuthenticated ? (
    <Navigate to="/dashboard" replace />
  ) : (
    <>{children}</>
  );
};

const App: React.FC = () => {
  // Enable dark mode globally
  document.documentElement.classList.add('dark');

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-white text-black dark:bg-surface-900 dark:text-white transition-colors duration-300">
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />

            <Route
              path="/register"
              element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              }
            />

            {/* Protected Routes */}
            <Route element={<AppLayout />}>
              <Route
                index
                element={<Navigate to="/dashboard" replace />}
              />

              <Route
                path="/dashboard"
                element={<DashboardPage />}
              />

              <Route
                path="/leads"
                element={<LeadsPage />}
              />

              <Route
                path="/leads/create"
                element={<CreateLeadPage />}
              />

              <Route
                path="/leads/:id"
                element={<LeadDetailPage />}
              />

              <Route
                path="/leads/:id/edit"
                element={<EditLeadPage />}
              />

              <Route
                path="/admin/analytics"
                element={<AnalyticsPage />}
              />
            </Route>

            {/* 404 */}
            <Route
              path="*"
              element={<NotFoundPage />}
            />
          </Routes>
        </BrowserRouter>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,

            style: {
              background: '#0f172a',
              color: '#f1f5f9',
              fontSize: '13px',
              fontFamily: 'DM Sans, sans-serif',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.07)',
              padding: '10px 14px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            },

            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },

            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
    </QueryClientProvider>
  );
};

export default App;