import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Calendar, Home, Users, Settings, LogOut, Menu, X,
  ChevronRight, Bell, Stethoscope, Scissors, Briefcase,
  Star, MapPin, Clock, Shield, LayoutDashboard
} from 'lucide-react';

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md' }) {
  const s = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' }[size];
  return (
    <div className={`${s} border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin`} />
  );
}

// ─── Page Loader ──────────────────────────────────────────────────────────────
export function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Spinner size="lg" />
        <p className="text-sm text-surface-400 font-medium">Loading…</p>
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon = Calendar, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-surface-100 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-surface-400" />
      </div>
      <h3 className="text-base font-semibold text-surface-800 mb-1">{title}</h3>
      {description && <p className="text-sm text-surface-500 mb-6 max-w-xs">{description}</p>}
      {action}
    </div>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    PENDING:   'badge-pending',
    APPROVED:  'badge-approved',
    REJECTED:  'badge-rejected',
    SUSPENDED: 'badge-rejected',
    CONFIRMED: 'badge-confirmed',
    CANCELLED: 'badge-cancelled',
    COMPLETED: 'badge-completed',
    RESCHEDULED: 'badge-confirmed',
  };
  return <span className={map[status] || 'badge-cancelled'}>{status}</span>;
}

// ─── Provider Type Icon ───────────────────────────────────────────────────────
export function ProviderTypeIcon({ type, className = 'w-5 h-5' }) {
  const icons = {
    HOSPITAL:   <Stethoscope className={className} />,
    SALON:      <Scissors className={className} />,
    CONSULTANT: <Briefcase className={className} />,
  };
  return icons[type] || <Calendar className={className} />;
}

// ─── Star Rating ──────────────────────────────────────────────────────────────
export function StarRating({ rating, max = 5 }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${i < Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-surface-200'}`}
        />
      ))}
      <span className="ml-1 text-xs font-medium text-surface-600">{rating?.toFixed(1) ?? '—'}</span>
    </div>
  );
}

// ─── Top Navbar (public) ──────────────────────────────────────────────────────
export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const dashPath = user?.role === 'ADMIN'
    ? '/admin' : user?.role === 'PROVIDER'
    ? '/provider/dashboard' : '/dashboard';

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-surface-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-xl text-surface-900">
          <span className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white text-sm">S</span>
          Schedulink
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          <Link to="/providers" className="btn-ghost text-sm">Browse Providers</Link>
          {user ? (
            <>
              <Link to={dashPath} className="btn-ghost text-sm">Dashboard</Link>
              <button onClick={() => { logout(); navigate('/'); }} className="btn-ghost text-sm">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
              <Link to="/register" className="btn-primary text-sm">Get started</Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button className="md:hidden btn-ghost p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-surface-100 bg-white px-4 py-4 space-y-1 animate-fade-in">
          <Link to="/providers" className="block btn-ghost w-full text-left" onClick={() => setOpen(false)}>Browse Providers</Link>
          {user ? (
            <>
              <Link to={dashPath} className="block btn-ghost w-full text-left" onClick={() => setOpen(false)}>Dashboard</Link>
              <button onClick={() => { logout(); navigate('/'); setOpen(false); }} className="block btn-ghost w-full text-left">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block btn-ghost w-full text-left" onClick={() => setOpen(false)}>Sign in</Link>
              <Link to="/register" className="block btn-primary w-full justify-center" onClick={() => setOpen(false)}>Get started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

// ─── Sidebar Layout ───────────────────────────────────────────────────────────
export function SidebarLayout({ navItems, children, title }) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen flex bg-surface-50">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-60'} flex-shrink-0 bg-white border-r border-surface-200 flex flex-col transition-all duration-200`}>
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-surface-200 gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">S</div>
          {!collapsed && <span className="font-display font-bold text-surface-900">Schedulink</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5">
          {navItems.map(item => {
            const active = location.pathname === item.to || location.pathname.startsWith(item.to + '/');
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-link ${active ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="flex-shrink-0" style={{ width: 18, height: 18 }} />
                {!collapsed && item.label}
              </Link>
            );
          })}
        </nav>

        {/* User + collapse */}
        <div className="p-3 border-t border-surface-200 space-y-1">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`nav-link w-full ${collapsed ? 'justify-center' : ''}`}
          >
            <Menu style={{ width: 18, height: 18 }} className="flex-shrink-0" />
            {!collapsed && 'Collapse'}
          </button>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className={`nav-link w-full text-red-600 hover:text-red-700 hover:bg-red-50 ${collapsed ? 'justify-center' : ''}`}
          >
            <LogOut style={{ width: 18, height: 18 }} className="flex-shrink-0" />
            {!collapsed && 'Sign out'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        {/* Top bar */}
        <div className="h-16 bg-white border-b border-surface-200 flex items-center px-6 gap-4 sticky top-0 z-30">
          <h1 className="text-base font-semibold text-surface-900">{title}</h1>
          <div className="ml-auto flex items-center gap-2">
            <div className="text-sm text-surface-500">{user?.name}</div>
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-sm font-semibold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </div>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon, color = 'brand', trend }) {
  const colors = {
    brand: 'bg-brand-50 text-brand-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    red:   'bg-red-50 text-red-600',
  };
  return (
    <div className="card-p flex items-start justify-between animate-fade-up">
      <div>
        <p className="text-xs font-medium text-surface-500 uppercase tracking-wide mb-1">{label}</p>
        <p className="text-2xl font-display font-bold text-surface-900">{value}</p>
        {trend && <p className="text-xs text-surface-400 mt-1">{trend}</p>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-surface-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative card w-full max-w-md animate-fade-up">
        <div className="flex items-center justify-between p-6 border-b border-surface-100">
          <h2 className="text-base font-semibold text-surface-900">{title}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
