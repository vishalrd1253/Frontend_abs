import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { adminApi } from '../services/api';
import { SidebarLayout, Spinner, EmptyState, StatusBadge, StatCard, Modal } from '../components/UI';
import { LayoutDashboard, Users, CheckCircle2, XCircle, AlertTriangle, Eye, Search } from 'lucide-react';

const navItems = [
  { to: '/admin',           label: 'Overview',   icon: LayoutDashboard },
  { to: '/admin/providers', label: 'Providers',  icon: Users },
];

// ─── Admin Overview ───────────────────────────────────────────────────────────
export function AdminDashboard() {
  const [stats, setStats]     = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [statsRes, pendingRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getProviders({ status: 'PENDING', size: 5 }),
      ]);
      setStats(statsRes.data);
      setPending(pendingRes.data.content);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <SidebarLayout navItems={navItems} title="Admin"><div className="flex justify-center py-20"><Spinner size="lg" /></div></SidebarLayout>;

  return (
    <SidebarLayout navItems={navItems} title="Admin Dashboard">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger">
        <StatCard label="Total providers" value={stats?.totalProviders ?? 0}  icon={Users}         color="brand" />
        <StatCard label="Pending review"  value={stats?.pendingProviders ?? 0} icon={AlertTriangle} color="amber" />
        <StatCard label="Customers"       value={stats?.totalCustomers ?? 0}   icon={Users}         color="green" />
        <StatCard label="Total bookings"  value={stats?.totalBookings ?? 0}    icon={LayoutDashboard} color="brand" />
      </div>

      {/* Pending quick view */}
      {pending.length > 0 && (
        <div className="card-p">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-surface-900">Pending approvals</h2>
            <a href="/admin/providers" className="text-sm text-brand-600 hover:text-brand-700 font-medium">View all →</a>
          </div>
          <div className="space-y-3">
            {pending.map(p => (
              <QuickApprovalRow key={p.id} provider={p} onAction={load} />
            ))}
          </div>
        </div>
      )}
    </SidebarLayout>
  );
}

function QuickApprovalRow({ provider: p, onAction }) {
  const [loading, setLoading] = useState(false);

  const approve = async () => {
    setLoading(true);
    try { await adminApi.approveProvider(p.id); toast.success(`${p.firmName} approved!`); onAction(); }
    catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-50">
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-surface-900 truncate">{p.firmName}</p>
        <p className="text-xs text-surface-500">{p.providerType} · {p.userEmail}</p>
      </div>
      <span className="text-xs text-surface-400">{format(new Date(p.createdAt), 'dd MMM')}</span>
      {loading ? <Spinner size="sm" /> : (
        <button onClick={approve} className="btn-primary text-xs px-3 py-1.5">Approve</button>
      )}
    </div>
  );
}

// ─── All Providers ────────────────────────────────────────────────────────────
export function AdminProvidersPage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [status, setStatus]       = useState('PENDING');
  const [page, setPage]           = useState(0);
  const [total, setTotal]         = useState(0);
  const [detailModal, setDetailModal] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const load = async (s = status, p = 0) => {
    setLoading(true);
    try {
      const { data } = await adminApi.getProviders({ status: s || undefined, page: p, size: 15 });
      setProviders(data.content);
      setTotal(data.totalElements);
      setPage(p);
    } catch { toast.error('Failed to load providers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const approve = async id => {
    setActionLoading(true);
    try { await adminApi.approveProvider(id); toast.success('Provider approved!'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionLoading(false); }
  };

  const reject = async () => {
    setActionLoading(true);
    try {
      await adminApi.rejectProvider(rejectModal.id, { rejectionReason: rejectReason });
      toast.success('Provider rejected');
      setRejectModal(null);
      setRejectReason('');
      load();
    } catch { toast.error('Failed'); }
    finally { setActionLoading(false); }
  };

  const suspend = async id => {
    if (!confirm('Suspend this provider?')) return;
    try { await adminApi.suspendProvider(id); toast.success('Provider suspended'); load(); }
    catch { toast.error('Failed'); }
  };

  const statusFilters = ['', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

  return (
    <SidebarLayout navItems={navItems} title="Provider Management">
      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {statusFilters.map(s => (
          <button key={s} onClick={() => { setStatus(s); load(s, 0); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
              status === s ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-surface-600 border-surface-200 hover:border-brand-300'
            }`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        : providers.length === 0 ? <EmptyState icon={Users} title="No providers" description="No providers with this status" />
        : (
          <>
            <div className="card overflow-hidden mb-4">
              <table className="w-full">
                <thead className="bg-surface-50 border-b border-surface-200">
                  <tr>
                    {['Business', 'Type', 'Email', 'Status', 'Submitted', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100">
                  {providers.map(p => (
                    <tr key={p.id} className="hover:bg-surface-50 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-sm text-surface-900">{p.firmName}</p>
                          {p.licenseNumber && <p className="text-xs text-surface-400">Lic: {p.licenseNumber}</p>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-surface-600">{p.providerType}</td>
                      <td className="px-4 py-3 text-sm text-surface-600">{p.userEmail}</td>
                      <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                      <td className="px-4 py-3 text-xs text-surface-400">{format(new Date(p.createdAt), 'dd MMM yyyy')}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => setDetailModal(p)} className="btn-ghost text-xs px-2 py-1"><Eye className="w-3.5 h-3.5" /></button>
                          {p.status === 'PENDING' && (
                            <>
                              <button onClick={() => approve(p.id)} className="btn-primary text-xs px-2 py-1" disabled={actionLoading}>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => setRejectModal(p)} className="btn-danger text-xs px-2 py-1">
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          {p.status === 'APPROVED' && (
                            <button onClick={() => suspend(p.id)} className="btn-ghost text-xs px-2 py-1 text-red-600 hover:bg-red-50">Suspend</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {total > 15 && (
              <div className="flex justify-center gap-2">
                <button className="btn-secondary" disabled={page === 0} onClick={() => load(status, page - 1)}>Previous</button>
                <span className="px-4 py-2 text-sm text-surface-600">{page + 1} / {Math.ceil(total / 15)}</span>
                <button className="btn-secondary" disabled={(page + 1) * 15 >= total} onClick={() => load(status, page + 1)}>Next</button>
              </div>
            )}
          </>
        )
      }

      {/* Detail modal */}
      <Modal open={!!detailModal} onClose={() => setDetailModal(null)} title="Provider details">
        {detailModal && (
          <dl className="space-y-3">
            {[
              ['Firm name', detailModal.firmName],
              ['Type', detailModal.providerType],
              ['Status', detailModal.status],
              ['Email', detailModal.userEmail],
              ['Phone', detailModal.userPhone],
              ['License', detailModal.licenseNumber],
              ['Submitted', format(new Date(detailModal.createdAt), 'dd MMM yyyy, hh:mm a')],
              ...(detailModal.rejectionReason ? [['Rejection reason', detailModal.rejectionReason]] : []),
            ].map(([k, v]) => v && (
              <div key={k} className="flex justify-between text-sm">
                <dt className="text-surface-500">{k}</dt>
                <dd className="font-medium text-surface-900 max-w-[60%] text-right">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </Modal>

      {/* Reject modal */}
      <Modal open={!!rejectModal} onClose={() => setRejectModal(null)} title="Reject provider">
        <div className="space-y-4"> 
          <p className="text-sm text-surface-600">Rejecting <strong>{rejectModal?.firmName}</strong>. Please provide a reason.</p>
          <div>
            <label className="label">Rejection reason</label>
            <textarea className="input resize-none h-24" value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="e.g. License number not valid" required />
          </div>
          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => setRejectModal(null)}>Cancel</button>
            <button className="btn-danger flex-1 justify-center" onClick={reject} disabled={actionLoading || !rejectReason.trim()}>
              {actionLoading ? <Spinner size="sm" /> : 'Reject provider'}
            </button>
          </div>
        </div>
      </Modal>
    </SidebarLayout>
  );
}
