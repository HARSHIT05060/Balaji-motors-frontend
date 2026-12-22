'use client';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Eye, Mail, MessageCircle, Phone, Search, Trash2, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import StatusBadge from '@/components/admin/StatusBadge';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { DEALER_CATEGORIES, DEALER_STATUSES, SHOWROOM_OPTIONS } from '@/lib/dealer';

const CAT = Object.fromEntries(DEALER_CATEGORIES.map((c) => [c.value, c.label]));
const SHOW = Object.fromEntries(SHOWROOM_OPTIONS.map((c) => [c.value, c.label]));
const when = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
const PAGE = 25;

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[150px_1fr] gap-3 py-2 border-b border-black/5 last:border-0 text-sm">
      <dt className="text-[#5C6661]">{label}</dt>
      <dd className="text-[#0B2924] font-medium break-words">{value}</dd>
    </div>
  );
}

export default function DealerEnquiriesAdminPage() {
  const toast = useToast();
  const { user } = useAuth() || {};
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1, counts: {} });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [active, setActive] = useState(null);
  const [note, setNote] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.dealerEnquiries.list({ search: search.trim(), status: statusFilter, page, limit: PAGE });
      setItems(res.data || []);
      setMeta(res.meta || res.pagination || { total: 0, totalPages: 1, counts: {} });
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page, toast]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);
  useEffect(() => setPage(1), [search, statusFilter]);

  const openDetail = async (item) => {
    setActive(item);
    setNextStatus(item.status);
    setNote('');
    try {
      const res = await adminApi.dealerEnquiries.get(item._id); // full record incl. history
      setActive(res.data);
    } catch (_) { /* list row is enough to show */ }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (nextStatus === active.status && !note.trim()) return toast?.error('Change the status or write a note first.');
    setSaving(true);
    try {
      const res = await adminApi.dealerEnquiries.update(active._id, { status: nextStatus, note: note.trim() || undefined });
      setActive(res.data);
      setNote('');
      toast?.success('Application updated');
      load();
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete the application from ${item.name}? This cannot be undone.`)) return;
    try {
      await adminApi.dealerEnquiries.remove(item._id);
      toast?.success('Application deleted');
      setActive(null);
      load();
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await adminApi.dealerEnquiries.downloadCsv({ search: search.trim(), status: statusFilter });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dealer-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const counts = meta.counts || {};
  const all = Object.values(counts).reduce((a, b) => a + b, 0);
  const canDelete = ['super_admin', 'admin'].includes(user?.role);

  return (
    <AdminShell
      title="Dealer Applications"
      subtitle="Dealership enquiries from the Become a Dealer page"
      actions={
        <button onClick={handleExport} className="btn-outline-dark !py-2 !px-4 !text-xs">
          <Download className="w-3.5 h-3.5" /> Export to Excel (CSV)
        </button>
      }
    >
      <div className="flex flex-wrap gap-2 mb-4" role="tablist" aria-label="Filter by status">
        {[{ value: '', label: 'All' }, ...DEALER_STATUSES].map((s) => {
          const n = s.value ? counts[s.value] || 0 : all;
          const on = statusFilter === s.value;
          return (
            <button
              key={s.value || 'all'}
              role="tab"
              aria-selected={on}
              onClick={() => setStatusFilter(s.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${on ? 'bg-[#0B2924] text-[#C7F000] border-[#0B2924]' : 'bg-white text-[#0B2924] border-[#0B2924]/15 hover:border-[#0B2924]/40'}`}
            >
              {s.label} <span className={on ? 'text-[#C7F000]/70' : 'text-[#5C6661]'}>{n}</span>
            </button>
          );
        })}
      </div>

      <div className="relative max-w-md mb-6">
        <Search className="w-4 h-4 text-[#5C6661] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input className="admin-input !pl-10" placeholder="Search name, mobile, city, firm or ID…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search applications" />
      </div>

      <div className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-x-auto shadow-sm">
        <table className="w-full min-w-[860px] text-sm">
          <thead>
            <tr className="border-b border-[#0B2924]/10 bg-[#FAF9F5] text-left text-[11px] font-label uppercase tracking-wider text-[#5C6661]">
              <th className="p-4">Applicant</th>
              <th className="p-4">Business</th>
              <th className="p-4">Location</th>
              <th className="p-4">Interested in</th>
              <th className="p-4">Submitted</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B2924]/8">
            {items.map((e) => (
              <tr key={e._id} className="hover:bg-[#FAF9F5] cursor-pointer" onClick={() => openDetail(e)}>
                <td className="p-4">
                  <div className="font-semibold text-[#0B2924]">{e.name}</div>
                  <div className="text-xs text-[#5C6661]">{e.phone}</div>
                  <div className="font-mono text-[10px] text-[#5C6661]/80 mt-0.5">{e.enquiryId}</div>
                </td>
                <td className="p-4 text-xs">{e.businessName || '—'}<div className="text-[#5C6661]">{e.businessType}</div></td>
                <td className="p-4 text-xs">{e.city}<div className="text-[#5C6661]">{e.state}</div></td>
                <td className="p-4 text-xs">{(e.categories || []).map((c) => CAT[c] || c).join(', ')}</td>
                <td className="p-4 text-xs text-[#5C6661] whitespace-nowrap">{when(e.createdAt)}</td>
                <td className="p-4"><StatusBadge status={e.status} /></td>
                <td className="p-4 text-right whitespace-nowrap" onClick={(ev) => ev.stopPropagation()}>
                  <button aria-label={`View ${e.name}`} onClick={() => openDetail(e)} className="p-2 rounded-lg hover:bg-[#F5F2E9] text-[#123B32]"><Eye className="w-4 h-4" /></button>
                  {canDelete && <button aria-label={`Delete ${e.name}`} onClick={() => handleDelete(e)} className="p-2 rounded-lg hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /></button>}
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-sm text-[#5C6661]">
                  {loading ? 'Loading…' : search || statusFilter ? 'No applications match this search.' : 'No dealer applications yet. They appear here as soon as someone submits the form on /become-a-dealer.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-[#5C6661]">
          <span>{meta.total} applications</span>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="p-2 rounded-lg border border-[#0B2924]/15 disabled:opacity-40" aria-label="Previous page"><ChevronLeft className="w-4 h-4" /></button>
            <span>Page {page} of {meta.totalPages}</span>
            <button disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)} className="p-2 rounded-lg border border-[#0B2924]/15 disabled:opacity-40" aria-label="Next page"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      )}

      {active && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onMouseDown={(e) => e.target === e.currentTarget && setActive(null)}>
          <div role="dialog" aria-modal="true" aria-label={`Application from ${active.name}`} className="bg-white rounded-[28px] max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#5C6661]">{active.enquiryId} · submitted {when(active.createdAt)}</p>
                <h2 className="font-serif-display text-3xl text-[#0B2924] mt-1">{active.name}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={`tel:+91${active.phone}`} className="inline-flex items-center gap-1.5 rounded-full bg-[#0B2924] text-[#C7F000] px-3 py-1.5 text-xs font-semibold"><Phone className="w-3.5 h-3.5" /> {active.phone}</a>
                  {active.whatsapp && <a href={`https://wa.me/91${active.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-[#0B2924]/15 px-3 py-1.5 text-xs font-semibold"><MessageCircle className="w-3.5 h-3.5" /> WhatsApp</a>}
                  {active.email && <a href={`mailto:${active.email}`} className="inline-flex items-center gap-1.5 rounded-full border border-[#0B2924]/15 px-3 py-1.5 text-xs font-semibold"><Mail className="w-3.5 h-3.5" /> {active.email}</a>}
                </div>
              </div>
              <button aria-label="Close" onClick={() => setActive(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
              <dl>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#5C6661] mb-1">Business</h3>
                <Row label="Firm name" value={active.businessName} />
                <Row label="Business type" value={active.businessType} />
                <Row label="Experience" value={active.experience} />
                <Row label="Current category" value={active.businessCategory} />
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#5C6661] mt-5 mb-1">Location</h3>
                <Row label="State" value={active.state} />
                <Row label="City" value={active.city} />
                <Row label="Area" value={active.area} />
                <Row label="Address" value={active.address} />
                <Row label="PIN code" value={active.pincode} />
              </dl>
              <dl>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#5C6661] mb-1 mt-5 md:mt-0">Requirements</h3>
                <Row label="Categories" value={(active.categories || []).map((c) => CAT[c] || c).join(', ')} />
                <Row label="Owns showroom" value={SHOW[active.showroom] || active.showroom} />
                <Row label="Space available" value={active.spaceAvailable} />
                <Row label="Investment" value={active.investmentRange} />
                <Row label="Preferred location" value={active.preferredLocation} />
                <Row label="Consent" value={active.consent ? `Given ${when(active.consentAt || active.createdAt)}` : 'No'} />
              </dl>
            </div>
            {active.message && (
              <div className="rounded-xl bg-[#F5F2E9] p-4 text-sm whitespace-pre-line"><strong className="block text-xs uppercase tracking-wider text-[#5C6661] mb-1">Message</strong>{active.message}</div>
            )}

            <form onSubmit={handleUpdate} className="space-y-4 rounded-2xl border border-[#0B2924]/10 p-5">
              <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-4">
                <div>
                  <label htmlFor="dl-status" className="admin-label">Status</label>
                  <select id="dl-status" className="admin-input" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                    {DEALER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="dl-note" className="admin-label">Internal note (only staff see this)</label>
                  <textarea id="dl-note" rows={2} className="admin-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Call outcome, meeting date, next step…" />
                </div>
              </div>
              <button type="submit" disabled={saving} className="btn-forest !py-2.5 !px-5 !text-xs disabled:opacity-60">{saving ? 'Saving…' : 'Save changes'}</button>
            </form>

            {(active.notes?.length > 0 || active.history?.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {active.notes?.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#5C6661]">Notes</h4>
                    {[...active.notes].reverse().map((n) => (
                      <div key={n._id || n.createdAt} className="text-xs p-3 rounded-xl bg-[#FAF9F5] border border-black/5">
                        <div className="text-[#5C6661] mb-1">{n.addedByName} · {when(n.createdAt)}</div>
                        {n.text}
                      </div>
                    ))}
                  </div>
                )}
                {active.history?.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#5C6661]">History</h4>
                    {[...active.history].reverse().map((h, i) => (
                      <div key={i} className="text-xs text-[#3F4A47]"><span className="text-[#5C6661]">{when(h.createdAt)} · {h.byName}:</span> {h.action}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
