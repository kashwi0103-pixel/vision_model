import { EffortPage } from './pages/EffortPage';
import { RecordsPage } from './pages/RecordsPage';
import { InspectionPage } from './pages/InspectionPage';
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './components/ui/Toast';
import { AppLayout } from './components/layout/AppLayout';
import { SplashPage } from './pages/SplashPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return null;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{from:location.pathname + location.search}} replace />;
  }
  return <>{children}</>;
};

function SignedOut({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading, options } = useAuth();
  const location = useLocation();
  if (loading) return null;
  if (location.pathname === '/signup' && !options.registration) return <Navigate to="/login" replace />;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <>{children}</>;
}

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Screen 1 — Splash Screen */}
              <Route path="/" element={<SignedOut><SplashPage /></SignedOut>} />

              {/* Screen 2 — Auth Screens */}
              <Route path="/login" element={<SignedOut><LoginPage /></SignedOut>} />
              <Route path="/signup" element={<SignedOut><SignupPage /></SignedOut>} />

              {/* Authenticated Desktop Shell */}
              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                {/* Screen 3 — Main Dashboard */}
                <Route path="/dashboard" element={<DashboardPage />} />

                {/* Workspace Routes */}
                <Route path="/inspections/new" element={<InspectionPage />} />
                <Route path="/effort" element={<EffortPage />} />
              <Route path="/history" element={<RecordsPage key="history" />} />
                <Route path="/assistant" element={<RecordsPage key="assistant" />} />
                <Route path="/reports" element={<RecordsPage key="reports" />} />
                <Route path="/expert-review" element={<RecordsPage key="expert-review" />} />
                <Route path="/settings" element={<PlaceholderPage kind="settings" />} />
                <Route path="/help" element={<PlaceholderPage kind="help" />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;

