import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PageLoader } from './components/UI';

// Pages
import LandingPage from './pages/LandingPage';
import { LoginPage, RegisterPage, ForgotPasswordPage } from './pages/AuthPages';
import { ProvidersPage, ProviderDetailPage } from './pages/ProviderPages';
import CustomerDashboard from './pages/CustomerDashboard';
import { ProviderDashboard, ProviderStaffPage, ProviderSlotsPage, ProviderProfilePage, ProviderBookingsPage } from './pages/ProviderDashboard';
import { AdminDashboard, AdminProvidersPage } from './pages/AdminDashboard';

// ─── Route Guards ─────────────────────────────────────────────────────────────
function RequireAuth({ children, allowedRoles }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to correct dashboard
    if (user.role === 'ADMIN')     return <Navigate to="/admin" replace />;
    if (user.role === 'PROVIDER')  return <Navigate to="/provider/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function RedirectIfAuth({ children }) {
  const { user } = useAuth();
  if (user) {
    if (user.role === 'ADMIN')    return <Navigate to="/admin" replace />;
    if (user.role === 'PROVIDER') return <Navigate to="/provider/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"         element={<LandingPage />} />
          <Route path="/providers" element={<ProvidersPage />} />
          <Route path="/providers/:id" element={<ProviderDetailPage />} />

          {/* Auth (redirect if already logged in) */}
          <Route path="/login" element={<RedirectIfAuth><LoginPage /></RedirectIfAuth>} />
          <Route path="/register" element={<RedirectIfAuth><RegisterPage /></RedirectIfAuth>} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Customer */}
          <Route path="/dashboard" element={
            <RequireAuth allowedRoles={['CUSTOMER']}>
              <CustomerDashboard />
            </RequireAuth>
          } />
          <Route path="/dashboard/bookings" element={
            <RequireAuth allowedRoles={['CUSTOMER']}>
              <CustomerDashboard />
            </RequireAuth>
          } />
          <Route path="/dashboard/profile" element={
            <RequireAuth allowedRoles={['CUSTOMER']}>
              <CustomerDashboard />
            </RequireAuth>
          } />

          {/* Provider */}
          <Route path="/provider/dashboard" element={
            <RequireAuth allowedRoles={['PROVIDER']}>
              <ProviderDashboard />
            </RequireAuth>
          } />
          <Route path="/provider/staff" element={
            <RequireAuth allowedRoles={['PROVIDER']}>
              <ProviderStaffPage />
            </RequireAuth>
          } />
          <Route path="/provider/slots" element={
            <RequireAuth allowedRoles={['PROVIDER']}>
              <ProviderSlotsPage />
            </RequireAuth>
          } />
          <Route path="/provider/bookings" element={
            <RequireAuth allowedRoles={['PROVIDER']}>
              <ProviderBookingsPage />
            </RequireAuth>
          } />
          <Route path="/provider/profile" element={
            <RequireAuth allowedRoles={['PROVIDER']}>
              <ProviderProfilePage />
            </RequireAuth>
          } />

          {/* Admin */}
          <Route path="/admin" element={
            <RequireAuth allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </RequireAuth>
          } />
          <Route path="/admin/providers" element={
            <RequireAuth allowedRoles={['ADMIN']}>
              <AdminProvidersPage />
            </RequireAuth>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#fff',
              color: '#0f172a',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'DM Sans, sans-serif',
              boxShadow: '0 4px 24px -2px rgba(0,0,0,0.08)',
            },
            success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#dc2626', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
