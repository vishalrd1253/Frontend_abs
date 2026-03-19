import { useState, useEffect } from 'react';
import { useSearchParams, Link, useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { providerApi, bookingApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Navbar, Spinner, EmptyState, StarRating, StatusBadge, ProviderTypeIcon, Modal } from '../components/UI';
import { Search, MapPin, Users, Calendar, Clock, AlertCircle } from 'lucide-react';

// ─── Provider Listing ─────────────────────────────────────────────────────────
export function ProvidersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);

  const type   = searchParams.get('type') || '';
  const search = searchParams.get('search') || '';

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const { data } = await providerApi.search({
        type:   type   || undefined,
        search: search || undefined,
        page: p, size: 12,
      });
      setProviders(data.content);
      setTotal(data.totalElements);
      setPage(p);
    } catch { toast.error('Failed to load providers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(0); }, [type, search]);

  const setFilter = (key, val) => {
    setSearchParams(prev => {
      if (val) prev.set(key, val); else prev.delete(key);
      return prev;
    });
  };

  const types = [
    { value: '',           label: 'All' },
    { value: 'HOSPITAL',   label: '🏥 Hospitals' },
    { value: 'SALON',      label: '💇 Salons' },
    { value: 'CONSULTANT', label: '👔 Consultants' },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-surface-900 mb-2">Find a provider</h1>
          <p className="text-surface-500">Browse verified service providers</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input className="input pl-10" placeholder="Search by name or location…"
              defaultValue={search}
              onKeyDown={e => e.key === 'Enter' && setFilter('search', e.target.value)} />
          </div>
          <div className="flex gap-2 flex-wrap">
            {types.map(t => (
              <button key={t.value} onClick={() => setFilter('type', t.value)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                  type === t.value
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-surface-700 border-surface-200 hover:border-brand-300'
                }`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : providers.length === 0 ? (
          <EmptyState icon={Search} title="No providers found" description="Try adjusting your filters" />
        ) : (
          <>
            <p className="text-sm text-surface-500 mb-4">{total} provider{total !== 1 ? 's' : ''} found</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 stagger">
              {providers.map(p => <ProviderCard key={p.id} provider={p} />)}
            </div>
            {total > 12 && (
              <div className="flex justify-center mt-10 gap-2">
                <button className="btn-secondary" disabled={page === 0} onClick={() => load(page - 1)}>Previous</button>
                <span className="px-4 py-2 text-sm text-surface-600">Page {page + 1}</span>
                <button className="btn-secondary" disabled={(page + 1) * 12 >= total} onClick={() => load(page + 1)}>Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ProviderCard({ provider: p }) {
  const typeColors = {
    HOSPITAL:   'bg-blue-50 text-blue-700',
    SALON:      'bg-pink-50 text-pink-700',
    CONSULTANT: 'bg-violet-50 text-violet-700',
  };
  return (
    <Link to={`/providers/${p.id}`}
      className="card p-5 flex flex-col hover:shadow-lift transition-all duration-300 hover:-translate-y-0.5 group">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-12 h-12 rounded-xl bg-surface-100 flex items-center justify-center flex-shrink-0">
          <ProviderTypeIcon type={p.providerType} className="w-6 h-6 text-surface-400" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-surface-900 truncate group-hover:text-brand-600 transition-colors">{p.firmName}</h3>
          <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-xs font-medium ${typeColors[p.providerType]}`}>
            {p.providerType}
          </span>
        </div>
      </div>
      <div className="flex items-start gap-1.5 text-xs text-surface-500 mb-3">
        <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
        <span className="line-clamp-1">{p.address}</span>
      </div>
      {p.description && <p className="text-xs text-surface-500 line-clamp-2 mb-3">{p.description}</p>}
      <div className="mt-auto flex items-center justify-between pt-3 border-t border-surface-100">
        <StarRating rating={p.averageRating} />
        <div className="flex items-center gap-1 text-xs text-surface-400">
          <Users className="w-3.5 h-3.5" />{p.staffCount} staff
        </div>
      </div>
    </Link>
  );
}

// ─── Provider Detail + Booking ─────────────────────────────────────────────────
export function ProviderDetailPage() {
  const { id } = useParams();
  const [provider, setProvider]       = useState(null);
  const [slots, setSlots]             = useState([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingModal, setBookingModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError]     = useState('');
  const [notes, setNotes]             = useState('');
  const { user, isCustomer }          = useAuth();
  const navigate                      = useNavigate();

  useEffect(() => {
    providerApi.getById(id)
      .then(r => setProvider(r.data))
      .catch(() => toast.error('Provider not found'));
  }, [id]);

  useEffect(() => {
    if (!id || !selectedDate) return;
    setLoadingSlots(true);
    providerApi.getSlots(id, selectedDate)
      .then(r => setSlots(r.data))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [id, selectedDate]);

  const openBookingModal = (slot) => {
    if (!user) { navigate('/login'); return; }
    if (!isCustomer) {
      toast.error('Only customers can book appointments. Please log in with a customer account.');
      return;
    }
    setSelectedSlot(slot);
    setBookingError('');
    setNotes('');
    setBookingModal(true);
  };

  const book = async () => {
    if (!user || !isCustomer) return;
    setBookingLoading(true);
    setBookingError('');
    try {
      // Use timestamp in idempotency key so re-booking same slot after cancel works fine
      const idempotencyKey = `${user.id}-${selectedSlot.id}-${Date.now()}`;
      await bookingApi.create({
        slotId:         selectedSlot.id,
        providerId:     id,
        notes:          notes.trim() || undefined,
        idempotencyKey,
      });
      toast.success('Appointment booked successfully!');
      setBookingModal(false);
      setSelectedSlot(null);
      setNotes('');
      // Refresh slots so booked slot disappears
      providerApi.getSlots(id, selectedDate).then(r => setSlots(r.data));
    } catch (err) {
      const msg = err.response?.data?.message || 'Booking failed. Please try again.';
      setBookingError(msg);
    } finally {
      setBookingLoading(false);
    }
  };

  if (!provider) return (
    <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>
  );

  const typeColors = {
    HOSPITAL:   'from-blue-500 to-cyan-500',
    SALON:      'from-pink-500 to-rose-500',
    CONSULTANT: 'from-violet-500 to-purple-500',
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-10">

        {/* Provider header */}
        <div className="card p-6 mb-6 flex flex-col sm:flex-row gap-5">
          <div className={`w-20 h-20 rounded-xl2 bg-gradient-to-br ${typeColors[provider.providerType]} flex items-center justify-center flex-shrink-0`}>
            <ProviderTypeIcon type={provider.providerType} className="w-10 h-10 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-start gap-3 mb-1">
              <h1 className="text-2xl font-display font-bold text-surface-900">{provider.firmName}</h1>
              <StatusBadge status={provider.status} />
            </div>
            <div className="flex items-center gap-1.5 text-sm text-surface-500 mb-2">
              <MapPin className="w-4 h-4" />{provider.address}
            </div>
            <StarRating rating={provider.averageRating} />
            {provider.description && <p className="text-sm text-surface-600 mt-3">{provider.description}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Staff list */}
          <div className="card-p">
            <h2 className="text-base font-semibold text-surface-900 mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-600" /> Our team ({provider.staffCount})
            </h2>
            {provider.staff?.length === 0 ? (
              <p className="text-sm text-surface-400">No staff listed yet.</p>
            ) : (
              <div className="space-y-3">
                {provider.staff?.map(s => (
                  <div key={s.id} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-sm font-semibold flex-shrink-0">
                      {s.name[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-surface-900 truncate">{s.name}</p>
                      <p className="text-xs text-surface-500 truncate">
                        {s.role}{s.specialization ? ` · ${s.specialization}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Slot booking */}
          <div className="lg:col-span-2 card-p">
            <h2 className="text-base font-semibold text-surface-900 mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-600" /> Available slots
            </h2>

            {/* Not logged in as customer warning */}
            {user && !isCustomer && (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex gap-2 text-sm text-amber-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                You're logged in as a <strong>{user.role}</strong>. Only customers can book appointments.
              </div>
            )}

            <input type="date" className="input mb-5"
              value={selectedDate}
              min={format(new Date(), 'yyyy-MM-dd')}
              onChange={e => setSelectedDate(e.target.value)} />

            {loadingSlots ? (
              <div className="flex justify-center py-8"><Spinner /></div>
            ) : slots.length === 0 ? (
              <EmptyState icon={Clock} title="No slots available"
                description="No available slots for this date. Try a different date." />
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map(slot => (
                  <button key={slot.id}
                    onClick={() => openBookingModal(slot)}
                    className="px-3 py-2.5 rounded-xl text-xs font-medium border transition-all bg-white text-surface-700 border-surface-200 hover:border-brand-400 hover:text-brand-600 hover:bg-brand-50 active:scale-95"
                  >
                    <div className="font-semibold">{format(new Date(slot.startAt), 'hh:mm a')}</div>
                    <div className="text-[10px] opacity-60 mt-0.5 truncate">{slot.staffName}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking confirmation modal */}
      <Modal open={bookingModal} onClose={() => { setBookingModal(false); setBookingError(''); }} title="Confirm appointment">
        {selectedSlot && (
          <div className="space-y-4">
            {/* Summary */}
            <div className="bg-brand-50 rounded-xl p-4 space-y-2.5">
              {[
                ['Provider',  provider.firmName],
                ['Staff',     selectedSlot.staffName],
                ['Date',      format(new Date(selectedSlot.startAt), 'EEEE, dd MMM yyyy')],
                ['Time',      `${format(new Date(selectedSlot.startAt), 'hh:mm a')} – ${format(new Date(selectedSlot.endAt), 'hh:mm a')}`],
                ['Location',  provider.address],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm">
                  <span className="text-surface-500">{k}</span>
                  <span className="font-medium text-surface-900 text-right max-w-[60%]">{v}</span>
                </div>
              ))}
            </div>

            {/* Notes */}
            <div>
              <label className="label">Notes <span className="text-surface-400 font-normal">(optional)</span></label>
              <textarea className="input resize-none h-20"
                placeholder="Any specific requirements or information for the provider…"
                value={notes} onChange={e => setNotes(e.target.value)} />
            </div>

            {/* Error message */}
            {bookingError && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {bookingError}
              </div>
            )}

            <div className="flex gap-3">
              <button className="btn-secondary flex-1"
                onClick={() => { setBookingModal(false); setBookingError(''); }}>
                Cancel
              </button>
              <button className="btn-primary flex-1 justify-center"
                onClick={book}
                disabled={bookingLoading}>
                {bookingLoading ? <><Spinner size="sm" /> Booking…</> : 'Confirm booking'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
