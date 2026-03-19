import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { format, addDays } from 'date-fns';
import { providerApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { SidebarLayout, Spinner, EmptyState, StatCard, Modal, StatusBadge } from '../components/UI';
import { LayoutDashboard, Users, Calendar, Settings, Plus, Trash2, Info, Clock, Phone, Mail } from 'lucide-react';

const navItems = [
  { to: '/provider/dashboard', label: 'Overview',    icon: LayoutDashboard },
  { to: '/provider/staff',     label: 'Staff',       icon: Users },
  { to: '/provider/slots',     label: 'Slots',       icon: Calendar },
  { to: '/provider/bookings',  label: 'Bookings',    icon: Clock },
  { to: '/provider/profile',   label: 'Profile',     icon: Settings },
];

// ─── Provider Overview ────────────────────────────────────────────────────────
export function ProviderDashboard() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    providerApi.getMyProfile()
      .then(r => setProfile(r.data))
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <SidebarLayout navItems={navItems} title="Dashboard">
      <div className="flex justify-center py-20"><Spinner size="lg" /></div>
    </SidebarLayout>
  );

  return (
    <SidebarLayout navItems={navItems} title="Provider Dashboard">
      {profile?.status !== 'APPROVED' && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
          <strong>Account status: {profile?.status}</strong>
          {profile?.status === 'PENDING' && ' — Your account is under admin review. You will be notified once approved.'}
          {profile?.status === 'REJECTED' && ` — Reason: ${profile?.rejectionReason || 'Not specified'}`}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger">
        <StatCard label="Staff members" value={profile?.staffCount ?? 0} icon={Users}    color="brand" />
        <StatCard label="Status"        value={profile?.status}           icon={Settings} color={profile?.status === 'APPROVED' ? 'green' : 'amber'} />
        <StatCard label="Rating"        value={profile?.averageRating ? `${profile.averageRating.toFixed(1)}★` : '—'} icon={Calendar} color="amber" />
        <StatCard label="Reviews"       value={profile?.reviewCount ?? 0} icon={LayoutDashboard} color="brand" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-p">
          <h2 className="text-base font-semibold text-surface-900 mb-4">Business info</h2>
          <dl className="space-y-3">
            {[
              ['Firm name',    profile?.firmName],
              ['Type',         profile?.providerType],
              ['Address',      profile?.address],
              ['Email',        profile?.userEmail],
              ['Phone',        profile?.userPhone],
            ].map(([k, v]) => v && (
              <div key={k} className="flex justify-between text-sm">
                <dt className="text-surface-500">{k}</dt>
                <dd className="font-medium text-surface-900 text-right max-w-[60%] truncate">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="card-p">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-surface-900">Team members</h2>
            <a href="/provider/staff" className="text-xs text-brand-600 hover:text-brand-700 font-medium">Manage →</a>
          </div>
          {profile?.staff?.length === 0 ? (
            <p className="text-sm text-surface-500">
              No staff added yet. <a href="/provider/staff" className="text-brand-600 underline">Add staff →</a>
            </p>
          ) : (
            <div className="space-y-3">
              {profile?.staff?.slice(0, 5).map(s => (
                <div key={s.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-sm font-semibold">
                    {s.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-surface-900">{s.name}</p>
                    <p className="text-xs text-surface-500">{s.role}</p>
                  </div>
                  <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${s.isActive ? 'bg-green-50 text-green-700' : 'bg-surface-100 text-surface-500'}`}>
                    {s.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}

// ─── Staff Management ─────────────────────────────────────────────────────────
export function ProviderStaffPage() {
  const [staff, setStaff]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ name: '', role: '', specialization: '', email: '', phone: '' });
  const [saving, setSaving]   = useState(false);

  const load = () => providerApi.getMyProfile()
    .then(r => setStaff(r.data.staff || []))
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const addStaff = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await providerApi.addStaff(form);
      toast.success('Staff added!');
      setModal(false);
      setForm({ name: '', role: '', specialization: '', email: '', phone: '' });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const remove = async id => {
    if (!confirm('Deactivate this staff member?')) return;
    try { await providerApi.removeStaff(id); toast.success('Deactivated'); load(); }
    catch { toast.error('Failed'); }
  };

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <SidebarLayout navItems={navItems} title="Staff Management">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title">Staff members</h1>
        <button className="btn-primary" onClick={() => setModal(true)}><Plus className="w-4 h-4" /> Add staff</button>
      </div>

      {loading ? <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        : staff.length === 0 ? (
          <EmptyState icon={Users} title="No staff yet" description="Add doctors, barbers, or consultants to your team"
            action={<button className="btn-primary" onClick={() => setModal(true)}>Add first staff member</button>} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
            {staff.map(s => (
              <div key={s.id} className="card-p flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold">{s.name[0]}</div>
                    <div>
                      <p className="font-semibold text-surface-900">{s.name}</p>
                      <p className="text-xs text-surface-500">{s.role}</p>
                    </div>
                  </div>
                  <button onClick={() => remove(s.id)} className="text-surface-300 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {s.specialization && <p className="text-xs text-surface-500 bg-surface-50 px-2 py-1 rounded-lg">{s.specialization}</p>}
                {s.email && <p className="text-xs text-surface-400">{s.email}</p>}
              </div>
            ))}
          </div>
        )
      }

      <Modal open={modal} onClose={() => setModal(false)} title="Add staff member">
        <form onSubmit={addStaff} className="space-y-4">
          {[['name','Full name','text',true],['role','Role (Doctor / Barber / Consultant)','text',true],
            ['specialization','Specialization (optional)','text',false],
            ['email','Email (optional)','email',false],['phone','Phone (optional)','text',false]
          ].map(([k, lbl, type, req]) => (
            <div key={k}>
              <label className="label">{lbl}</label>
              <input className="input" type={type} value={form[k]} onChange={set(k)} required={req} />
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={saving}>
              {saving ? <Spinner size="sm" /> : 'Add staff'}
            </button>
          </div>
        </form>
      </Modal>
    </SidebarLayout>
  );
}

// ─── Bookings Management ──────────────────────────────────────────────────────
export function ProviderBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(0);
  const [filter, setFilter]     = useState('ALL');

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const { data } = await providerApi.getProviderBookings({ page: p, size: 20 });
      setBookings(data.content);
      setTotal(data.totalElements);
      setPage(p);
    } catch { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const statusFilters = ['ALL', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'RESCHEDULED'];

  const filtered = filter === 'ALL'
    ? bookings
    : bookings.filter(b => b.status === filter);

  const upcoming  = bookings.filter(b => b.status === 'CONFIRMED' && new Date(b.startAt) > new Date());
  const past      = bookings.filter(b => b.status === 'CONFIRMED' && new Date(b.startAt) <= new Date());
  const cancelled = bookings.filter(b => b.status === 'CANCELLED');

  return (
    <SidebarLayout navItems={navItems} title="Booking Management">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger">
        <StatCard label="Total bookings"  value={total}            icon={Calendar}         color="brand" />
        <StatCard label="Upcoming"        value={upcoming.length}  icon={Clock}            color="green" />
        <StatCard label="Past"            value={past.length}      icon={LayoutDashboard}  color="brand" />
        <StatCard label="Cancelled"       value={cancelled.length} icon={Settings}         color="amber" />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {statusFilters.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
              filter === s
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white text-surface-600 border-surface-200 hover:border-brand-300'
            }`}>
            {s === 'ALL' ? `All (${total})` : s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Calendar} title="No bookings yet"
          description="When customers book your slots, they will appear here." />
      ) : (
        <>
          <div className="space-y-3 stagger">
            {filtered.map(b => <ProviderBookingRow key={b.id} booking={b} onRefresh={() => load(page)} />)}
          </div>
          {total > 20 && (
            <div className="flex justify-center mt-6 gap-2">
              <button className="btn-secondary" disabled={page === 0} onClick={() => load(page - 1)}>Previous</button>
              <span className="px-4 py-2 text-sm text-surface-600">Page {page + 1}</span>
              <button className="btn-secondary" disabled={(page + 1) * 20 >= total} onClick={() => load(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </SidebarLayout>
  );
}

function ProviderBookingRow({ booking: b, onRefresh }) {
  const isPast     = new Date(b.startAt) < new Date();
  const isUpcoming = b.status === 'CONFIRMED' && !isPast;

  return (
    <div className={`card p-4 flex flex-col sm:flex-row gap-4 ${isUpcoming ? 'border-brand-200 bg-brand-50/30' : ''}`}>
      {/* Time block */}
      <div className="flex-shrink-0 w-24 text-center bg-white rounded-xl border border-surface-200 p-2">
        <p className="text-xs text-surface-400 font-medium">{format(new Date(b.startAt), 'dd MMM')}</p>
        <p className="text-base font-bold text-surface-900">{format(new Date(b.startAt), 'hh:mm')}</p>
        <p className="text-xs text-surface-400">{format(new Date(b.startAt), 'a')}</p>
      </div>

      {/* Main info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <StatusBadge status={b.status} />
          {isUpcoming && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">Upcoming</span>
          )}
          <span className="text-xs text-surface-400">with {b.staffName}</span>
        </div>

        {/* Customer details */}
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {b.customerName && (
            <span className="text-sm font-medium text-surface-900">{b.customerName}</span>
          )}
          {b.customerPhone && (
            <span className="flex items-center gap-1 text-xs text-surface-500">
              <Phone className="w-3 h-3" />{b.customerPhone}
            </span>
          )}
          {b.customerEmail && (
            <span className="flex items-center gap-1 text-xs text-surface-500">
              <Mail className="w-3 h-3" />{b.customerEmail}
            </span>
          )}
        </div>

        {b.notes && (
          <p className="text-xs text-surface-400 mt-1 italic">"{b.notes}"</p>
        )}
      </div>

      {/* End time */}
      <div className="flex-shrink-0 text-right self-center">
        <p className="text-xs text-surface-400">
          {format(new Date(b.startAt), 'hh:mm a')} – {format(new Date(b.endAt), 'hh:mm a')}
        </p>
        <p className="text-xs text-surface-400 mt-1">
          Booked {format(new Date(b.bookedAt), 'dd MMM')}
        </p>
      </div>
    </div>
  );
}

// ─── Slot Generator ───────────────────────────────────────────────────────────
export function ProviderSlotsPage() {
  const [staff, setStaff]         = useState([]);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [fromDate, setFromDate]   = useState(format(new Date(), 'yyyy-MM-dd'));
  const [toDate, setToDate]       = useState(format(addDays(new Date(), 7), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime]     = useState('17:00');
  const [duration, setDuration]   = useState(30);
  const [generated, setGenerated] = useState([]);
  const [loading, setLoading]     = useState(false);

  useEffect(() => {
    providerApi.getMyProfile().then(r => {
      const s = r.data.staff || [];
      setStaff(s);
      if (s.length > 0) setSelectedStaff(s[0].id);
    });
  }, []);

  const generate = async e => {
    e.preventDefault();
    if (!selectedStaff) { toast.error('Select a staff member first'); return; }
    setLoading(true);
    try {
      const { data } = await providerApi.generateSlotsDirect({
        staffMemberId: selectedStaff, fromDate, toDate,
        startTime, endTime, slotDurationMins: Number(duration),
      });
      setGenerated(data);
      toast.success(`${data.length} slots created!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate slots');
    } finally { setLoading(false); }
  };

  const presets = [
    { label: 'Morning (9–13)',    start: '09:00', end: '13:00' },
    { label: 'Afternoon (13–17)', start: '13:00', end: '17:00' },
    { label: 'Full day (9–17)',   start: '09:00', end: '17:00' },
    { label: 'Evening (17–21)',   start: '17:00', end: '21:00' },
  ];

  const slotsPerDay = startTime && endTime && duration
    ? Math.floor((
        (parseInt(endTime.split(':')[0]) * 60 + parseInt(endTime.split(':')[1])) -
        (parseInt(startTime.split(':')[0]) * 60 + parseInt(startTime.split(':')[1]))
      ) / duration)
    : 0;

  const daysCount = fromDate && toDate
    ? Math.ceil((new Date(toDate) - new Date(fromDate)) / (1000*60*60*24) + 1)
    : 0;

  return (
    <SidebarLayout navItems={navItems} title="Slot Management">
      <div className="max-w-xl">
        <h1 className="section-title mb-1">Generate appointment slots</h1>
        <p className="text-sm text-surface-500 mb-6">Create available time slots for customers to book.</p>

        <div className="card-p mb-6">
          <form onSubmit={generate} className="space-y-5">
            <div>
              <label className="label">Staff member</label>
              {staff.length === 0 ? (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
                  No staff added yet. <a href="/provider/staff" className="underline font-medium">Add staff first →</a>
                </div>
              ) : (
                <select className="input" value={selectedStaff} onChange={e => setSelectedStaff(e.target.value)} required>
                  {staff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
                </select>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">From date</label>
                <input type="date" className="input" value={fromDate}
                  min={format(new Date(), 'yyyy-MM-dd')} onChange={e => setFromDate(e.target.value)} required />
              </div>
              <div>
                <label className="label">To date</label>
                <input type="date" className="input" value={toDate}
                  min={fromDate} onChange={e => setToDate(e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="label">Working hours</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {presets.map(p => (
                  <button key={p.label} type="button"
                    onClick={() => { setStartTime(p.start); setEndTime(p.end); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      startTime === p.start && endTime === p.end
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-white text-surface-600 border-surface-200 hover:border-brand-300'
                    }`}>
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Start time</label>
                  <input type="time" className="input" value={startTime} onChange={e => setStartTime(e.target.value)} required />
                </div>
                <div>
                  <label className="label">End time</label>
                  <input type="time" className="input" value={endTime} onChange={e => setEndTime(e.target.value)} required />
                </div>
              </div>
            </div>

            <div>
              <label className="label">Slot duration</label>
              <div className="flex flex-wrap gap-2">
                {[15, 20, 30, 45, 60, 90].map(d => (
                  <button key={d} type="button" onClick={() => setDuration(d)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                      duration === d
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-white text-surface-600 border-surface-200 hover:border-brand-300'
                    }`}>
                    {d} min
                  </button>
                ))}
              </div>
            </div>

            {slotsPerDay > 0 && daysCount > 0 && (
              <div className="flex items-start gap-2 p-3 bg-brand-50 rounded-xl text-sm text-brand-700">
                <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>
                  <strong>{slotsPerDay}</strong> slots/day × <strong>{daysCount}</strong> days =
                  up to <strong>{slotsPerDay * daysCount}</strong> total slots
                </span>
              </div>
            )}

            <button type="submit" className="btn-primary w-full justify-center py-3"
              disabled={loading || staff.length === 0}>
              {loading ? <><Spinner size="sm" /> Generating…</> : 'Generate slots'}
            </button>
          </form>
        </div>

        {generated.length > 0 && (
          <div className="card-p">
            <h3 className="font-semibold text-surface-900 mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold">✓</span>
              {generated.length} slots created
            </h3>
            <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
              {generated.map(s => (
                <div key={s.id} className="px-3 py-2 bg-green-50 border border-green-100 rounded-lg text-center">
                  <p className="text-xs font-medium text-green-800">{format(new Date(s.startAt), 'dd MMM')}</p>
                  <p className="text-xs text-green-700">{format(new Date(s.startAt), 'hh:mm a')}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}

// ─── Profile Edit ─────────────────────────────────────────────────────────────
export function ProviderProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm]       = useState({});
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    providerApi.getMyProfile().then(r => {
      setProfile(r.data);
      setForm({ firmName: r.data.firmName, address: r.data.address, description: r.data.description || '' });
    });
  }, []);

  const save = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await providerApi.updateProfile(form);
      setProfile(updated.data);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  if (!profile) return (
    <SidebarLayout navItems={navItems} title="Profile">
      <div className="flex justify-center py-20"><Spinner size="lg" /></div>
    </SidebarLayout>
  );

  return (
    <SidebarLayout navItems={navItems} title="Profile Settings">
      <div className="max-w-lg">
        <form onSubmit={save} className="card-p space-y-4">
          <h2 className="text-base font-semibold text-surface-900 mb-2">Edit profile</h2>
          {[['firmName','Business name'], ['address','Address']].map(([k, lbl]) => (
            <div key={k}>
              <label className="label">{lbl}</label>
              <input className="input" value={form[k] || ''} onChange={set(k)} required />
            </div>
          ))}
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none h-28" value={form.description || ''}
              onChange={set('description')} placeholder="Tell customers about your services…" />
          </div>
          <button type="submit" className="btn-primary justify-center w-full" disabled={saving}>
            {saving ? <Spinner size="sm" /> : 'Save changes'}
          </button>
        </form>
      </div>
    </SidebarLayout>
  );
}
