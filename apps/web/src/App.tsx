import { useEffect, useRef, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { BRAND } from '@/config/brand';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useAppStore } from '@/store/useAppStore';
import { getMeApi, refreshSessionApi } from '@/services/authApi';
import { fetchDashboardApi, getBrowserTimeZone, sendHeartbeatApi } from '@/services/learningApi';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { LandingPage } from '@/pages/LandingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { LibraryPage } from '@/pages/LibraryPage';
import { WorkspacePage } from '@/pages/WorkspacePage';
import { AuthPage } from '@/pages/AuthPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { CompareLabPage } from '@/pages/CompareLabPage';
import { ComplexityLabPage } from '@/pages/ComplexityLabPage';
import { InterviewPrepPage } from '@/pages/InterviewPrepPage';
import { LabsPage } from '@/pages/LabsPage';
import { AdminOverviewPage } from '@/pages/admin/AdminOverviewPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminProblemsPage } from '@/pages/admin/AdminProblemsPage';
import { AdminSubmissionsPage } from '@/pages/admin/AdminSubmissionsPage';
import { AdminAnalyticsPage } from '@/pages/admin/AdminAnalyticsPage';
import { AdminHealthPage } from '@/pages/admin/AdminHealthPage';
import { AdminAuditLogsPage } from '@/pages/admin/AdminAuditLogsPage';

function SessionLoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center gap-3 bg-bg-primary text-text-primary"
    >
      <BrandLogo size="lg" className="animate-pulse" />
      <p className="text-xs font-medium text-text-muted">Loading {BRAND.name}...</p>
    </div>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const authStatus = useAppStore((s) => s.authStatus);
  const location = useLocation();

  if (authStatus === 'checking') {
    return <SessionLoadingScreen />;
  }
  if (authStatus === 'unauthenticated') {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const authStatus = useAppStore((s) => s.authStatus);
  const authUser = useAppStore((s) => s.authUser);
  const location = useLocation();

  if (authStatus === 'checking') {
    return <SessionLoadingScreen />;
  }
  if (authStatus === 'unauthenticated') {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }
  if (authUser?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function PresenceHeartbeat() {
  const authStatus = useAppStore((s) => s.authStatus);
  const accessToken = useAppStore((s) => s.accessToken);
  const location = useLocation();
  const lastSentRef = useRef<number>(0);

  useEffect(() => {
    if (authStatus !== 'authenticated' || !accessToken) return;

    const send = (force = false) => {
      const now = Date.now();
      if (!force && now - lastSentRef.current < 45_000) return;
      lastSentRef.current = now;
      const match = /^\/workspace\/([^/]+)/.exec(location.pathname);
      void sendHeartbeatApi(accessToken, {
        path: location.pathname,
        algorithmId: match?.[1],
      }).catch(() => {});
    };

    send(false);
    const interval = window.setInterval(() => send(true), 60_000);
    return () => window.clearInterval(interval);
  }, [authStatus, accessToken, location.pathname]);

  return null;
}

function PublicOnlyAuth({ children }: { children: ReactNode }) {
  const authStatus = useAppStore((s) => s.authStatus);
  const location = useLocation();

  if (authStatus === 'checking') {
    return <SessionLoadingScreen />;
  }
  if (authStatus === 'authenticated') {
    const fromState = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
    const target =
      fromState && fromState.pathname !== '/auth'
        ? `${fromState.pathname}${fromState.search ?? ''}`
        : '/';
    return <Navigate to={target} replace />;
  }
  return <>{children}</>;
}

export function App() {
  const theme = useAppStore((s) => s.theme);
  const highContrast = useAppStore((s) => s.highContrast);
  const authStatus = useAppStore((s) => s.authStatus);
  const setAuth = useAppStore((s) => s.setAuth);
  const setTheme = useAppStore((s) => s.setTheme);
  const clearAuth = useAppStore((s) => s.clearAuth);
  const hydrateFromDashboard = useAppStore((s) => s.hydrateFromDashboard);
  const authUserId = useAppStore((s) => s.authUser?.id);
  const accessToken = useAppStore((s) => s.accessToken);

  useEffect(() => {
    if (authStatus !== 'authenticated' || !accessToken || !authUserId) return;
    let active = true;
    void fetchDashboardApi(accessToken, getBrowserTimeZone())
      .then((dash) => {
        if (active) hydrateFromDashboard(dash);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [authStatus, accessToken, authUserId, hydrateFromDashboard]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }, [theme, highContrast]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const refreshed = await refreshSessionApi();
        if (!active) return;
        try {
          const me = await getMeApi(refreshed.accessToken);
          if (!active) return;
          setAuth(me.user, refreshed.accessToken);
          if (me.preferences?.theme) {
            setTheme(me.preferences.theme);
          }
        } catch {
          if (!active) return;
          setAuth(refreshed.user, refreshed.accessToken);
        }
      } catch {
        if (!active) return;
        clearAuth();
      }
    })();
    return () => {
      active = false;
    };
  }, [setAuth, setTheme, clearAuth]);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <PresenceHeartbeat />
        <div className="flex min-h-screen flex-col bg-bg-primary text-text-primary">
          {authStatus === 'authenticated' && <Navbar />}
          <main className="flex-1">
            <Routes>
              <Route
                path="/auth"
                element={
                  <PublicOnlyAuth>
                    <AuthPage />
                  </PublicOnlyAuth>
                }
              />
              <Route
                path="/"
                element={
                  <RequireAuth>
                    <LandingPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <RequireAuth>
                    <DashboardPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/library"
                element={
                  <RequireAuth>
                    <LibraryPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/workspace/:algoId"
                element={
                  <RequireAuth>
                    <WorkspacePage />
                  </RequireAuth>
                }
              />
              <Route
                path="/labs"
                element={
                  <RequireAuth>
                    <LabsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/compare"
                element={
                  <RequireAuth>
                    <CompareLabPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/complexity"
                element={
                  <RequireAuth>
                    <ComplexityLabPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/interview"
                element={
                  <RequireAuth>
                    <InterviewPrepPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/profile"
                element={
                  <RequireAuth>
                    <ProfilePage />
                  </RequireAuth>
                }
              />
              <Route
                path="/admin"
                element={
                  <RequireAdmin>
                    <AdminOverviewPage />
                  </RequireAdmin>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <RequireAdmin>
                    <AdminUsersPage />
                  </RequireAdmin>
                }
              />
              <Route
                path="/admin/problems"
                element={
                  <RequireAdmin>
                    <AdminProblemsPage />
                  </RequireAdmin>
                }
              />
              <Route
                path="/admin/submissions"
                element={
                  <RequireAdmin>
                    <AdminSubmissionsPage />
                  </RequireAdmin>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <RequireAdmin>
                    <AdminAnalyticsPage />
                  </RequireAdmin>
                }
              />
              <Route
                path="/admin/health"
                element={
                  <RequireAdmin>
                    <AdminHealthPage />
                  </RequireAdmin>
                }
              />
              <Route
                path="/admin/audit"
                element={
                  <RequireAdmin>
                    <AdminAuditLogsPage />
                  </RequireAdmin>
                }
              />
              <Route
                path="*"
                element={
                  <Navigate to={authStatus === 'authenticated' ? '/' : '/auth'} replace />
                }
              />
            </Routes>
          </main>
          {authStatus === 'authenticated' && <Footer />}
        </div>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
