import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { bookingApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { SidebarLayout, Spinner, EmptyState, StatusBadge, ProviderTypeIcon, Modal, StatCard } from '../components/UI';
import { Calendar, Clock, MapPin, X, Search, LayoutDashboard, User } from 'lucide-react';

const navItems = [
  { to: '/dashboard',          label: 'Overview',     icon: LayoutDashboard },
  { to: '/dashboard/bookings', label: 'My Bookings',  icon: Calendar },
  { to: '/dashboard/profile',  label: 'Profile',      icon: User },
];

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const { data } = await bookingApi.getMyBookings({ page: p, size: 10 });
      setBookings(data.content);
      setTotal(data.totalElements);
      setPage(p);
    } catch { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const cancel = async () => {
    setCancelling(true);
    try {
      await bookingApi.cancel(cancelModal.id, { reason: cancelReason });
      toast.success('Booking cancelled');
      setCancelModal(null);
      setCancelReason('');
      load(page);
    } catch (err) { toast.error(err.response?.data?.message || 'Cancel failed'); }
    finally { setCancelling(false); }
  };

  const upcoming = bookings.filter(b => b.status === 'CONFIRMED' || b.status === 'RESCHEDULED');
  const past     = bookings.filter(b => b.status !== 'CONFIRMED' && b.status !== 'RESCHEDULED');

  return (
    <SidebarLayout navItems={navItems} title="My Dashboard">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger">
        <StatCard label="Total bookings"  value={total}            icon={Calendar} color="brand" />
        <StatCard label="Upcoming"        value={upcoming.length}  icon={Clock}    color="green" />
        <StatCard label="Completed"       value={past.filter(b => b.status === 'COMPLETED').length} icon={LayoutDashboard} color="brand" />
        <StatCard label="Cancelled"       value={past.filter(b => b.status === 'CANCELLED').length} icon={X} color="red" />
      </div>

      {/* Upcoming */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Upcoming appointments</h2>
          <Link to="/providers" className="btn-primary text-sm">Book new</Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : upcoming.length === 0 ? (
          <EmptyState icon={Calendar} title="No upcoming appointments"
            description="Browse providers and book your first appointment"
            action={<Link to="/providers" className="btn-primary">Browse providers</Link>} />
        ) : (
          <div className="space-y-3 stagger">
            {upcoming.map(b => <BookingCard key={b.id} booking={b} onCancel={() => setCancelModal(b)} />)}
          </div>
        )}
      </div>

      {/* Past */}
      {past.length > 0 && (
        <div>
          <h2 className="section-title mb-4">Past appointments</h2>
          <div className="space-y-3 stagger">
            {past.map(b => <BookingCard key={b.id} booking={b} past />)}
          </div>
          {total > 10 && (
            <div className="flex justify-center mt-6 gap-2">
              <button className="btn-secondary" disabled={page === 0} onClick={() => load(page - 1)}>Previous</button>
              <button className="btn-secondary" disabled={(page + 1) * 10 >= total} onClick={() => load(page + 1)}>Next</button>
            </div>
          )}
        </div>
      )}

      {/* Cancel modal */}
      <Modal open={!!cancelModal} onClose={() => setCancelModal(null)} title="Cancel appointment">
        <div className="space-y-4">
          <p className="text-sm text-surface-600">Are you sure you want to cancel your appointment at <strong>{cancelModal?.providerName}</strong>?</p>
          <div>
            <label className="label">Reason (optional)</label>
            <textarea className="input resize-none h-20" value={cancelReason} onChange={e => setCancelReason(e.target.value)} placeholder="Why are you cancelling?" />
          </div>
          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => setCancelModal(null)}>Keep it</button>
            <button className="btn-danger flex-1 justify-center" onClick={cancel} disabled={cancelling}>
              {cancelling ? <Spinner size="sm" /> : 'Yes, cancel'}
            </button>
          </div>
        </div>
      </Modal>
    </SidebarLayout>
  );
}

function BookingCard({ booking: b, onCancel, past }) {
  const isUpcoming = !past;
  return (
    <div className="card p-4 flex flex-col sm:flex-row sm:items-center gap-4 animate-fade-up">
      <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
        <ProviderTypeIcon type={b.providerType} className="w-5 h-5 text-brand-600" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h3 className="font-semibold text-surface-900 text-sm truncate">{b.providerName}</h3>
          <StatusBadge status={b.status} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <span className="flex items-center gap-1 text-xs text-surface-500">
            <Clock className="w-3.5 h-3.5" />
            {format(new Date(b.startAt), 'dd MMM yyyy, hh:mm a')}
          </span>
          <span className="flex items-center gap-1 text-xs text-surface-500">
            <MapPin className="w-3.5 h-3.5" />
            {b.address}
          </span>
        </div>
        {b.staffName && <p className="text-xs text-surface-400 mt-1">With {b.staffName}</p>}
      </div>
      {isUpcoming && onCancel && (
        <button onClick={onCancel} className="btn-ghost text-xs text-red-600 hover:bg-red-50 flex-shrink-0">
          Cancel
        </button>
      )}
    </div>
  );
}
