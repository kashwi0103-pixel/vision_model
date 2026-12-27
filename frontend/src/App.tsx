import { RecordsPage } from './pages/RecordsPage';
import { InspectionPage } from './pages/InspectionPage';
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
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
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Screen 1 — Splash Screen */}
              <Route path="/" element={<SplashPage />} />

              {/* Screen 2 — Auth Screens */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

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

                {/* Phase 2 & Phase 3 Route Shells */}
                <Route path="/inspections/new" element={<InspectionPage />} />
                <Route path="/history" element={<RecordsPage key="history" />} />
                <Route path="/assistant" element={<RecordsPage key="assistant" />} />
                <Route path="/reports" element={<RecordsPage key="reports" />} />
                <Route path="/expert-review" element={<RecordsPage key="expert-review" />} />
                <Route
                  path="/settings"
                  element={
                    <PlaceholderPage
                      title="Workspace Settings"
                      phase="Phase 3"
                      description="Configure backend API mode (VITE_USE_MOCK), language defaults, and service hub task-pack options."
                      plannedItems={[
                        'FastAPI endpoint health check preview (/health)',
                        'Configurable task-pack models and part checklists',
                        'Notification and accessibility preferences',
                      ]}
                    />
                  }
                />
                <Route
                  path="/help"
                  element={
                    <PlaceholderPage
                      title="Help & Support"
                      phase="Phase 3"
                      description="Field capture guidelines, ROI framing instructions, and troubleshooting resources for two-wheeler inspections."
                      plannedItems={[
                        'Lighting, glare, and camera distance quick reference',
                        'Step-by-step guide for drawing accurate part ROI boxes',
                        'EY Techathon 7.0 demo mode documentation',
                      ]}
                    />
                  }
                />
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

