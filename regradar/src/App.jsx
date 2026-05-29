import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { sW as AuthProvider } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DashboardLayout from './pages/DashboardLayout';
import Dashboard from './pages/Dashboard';
import ConnectorsPage from './pages/ConnectorsPage';
import SourcesPage from './pages/SourcesPage';
import AlertsPage from './pages/AlertsPage';
import ReportsPage from './pages/ReportsPage';
import ExecutivePage from './pages/ExecutivePage';
import SettingsPage from './pages/SettingsPage';
import UpdateDetailsPage from './pages/UpdateDetailsPage';
import NotFoundPage from './pages/NotFoundPage';

// Import our custom guard logic directly
import { _x } from './context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

// Custom Route Guard replicating original lW behavior
function AppRouteGuard({ children }) {
  const { session, loading } = _x();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-muted-foreground text-sm">
        Loading…
      </div>
    );
  }

  if (!session) {
    return <Navigate to={`/auth?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Public Auth Page */}
          <Route path="/auth" element={<AuthPage />} />
          
          {/* Protected App Routes */}
          <Route 
            path="/app" 
            element={
              <AppRouteGuard>
                <DashboardLayout />
              </AppRouteGuard>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="connectors" element={<ConnectorsPage />} />
            <Route path="sources" element={<SourcesPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="executive" element={<ExecutivePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="update/:id" element={<UpdateDetailsPage />} />
          </Route>

          {/* Fallback routes */}
          <Route path="/index" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </AuthProvider>
  );
}

export default App;
export { AppRouteGuard as lW };
