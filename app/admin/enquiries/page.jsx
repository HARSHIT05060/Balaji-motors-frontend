'use client';
import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, Search, Trash2, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import StatusBadge from '@/components/admin/StatusBadge';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/utils/format';

const STATUSES = ['new', 'in_progress', 'contacted', 'interested', 'converted', 'not_interested', 'closed'];

export default function EnquiriesAdminPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [active, setActive] = useState(null);
  const [note, setNote] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await adminApi.enquiries.list({ search, status: statusFilter, limit: 100 });
      setItems(res.data || []);
    } catch (err) {
      toast?.error(err.message);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const openDetail = (item) => {
    setActive(item);
    setNextStatus(item.status);
    setFollowUpDate(item.followUpDate ? item.followUpDate.slice(0, 10) : '');
    setNote('');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await adminApi.enquiries.update(active._id, {
        status: nextStatus,
        followUpDate: followUpDate || null,
        note: note.trim() || undefined
      });
      setActive(res.data);
      setNote('');
      toast?.success('Enquiry updated');
      load();
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await adminApi.enquiries.downloadCsv();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'balaji-ev-enquiries.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast?.error(err.message);
    }
  };

  return (
    <AdminShell
      title="Enquiries CRM"
      subtitle="Track customer leads, follow-up notes, statuses, and CSV exports"
      actions={
        <button onClick={handleExport} className="btn-outline-dark !py-2 !px-4 !text-xs">
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      }
    >
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#5C6661] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input className="admin-input !pl-10" placeholder="Search ID, name, phone..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="admin-input !w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      <div className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-x-auto shadow-sm">
        <table className="w-full min-w-[780px] text-sm">
          <thead>
            <tr className="border-b border-[#0B2924]/10 bg-[#FAF9F5] text-left text-[11px] font-label uppercase tracking-wider text-[#5C6661]">
              <th className="p-4">Enquiry ID</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Product</th>
              <th className="p-4">Source</th>
              <th className="p-4">Date</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B2924]/8">
            {items.map((e) => (
              <tr key={e._id} className="hover:bg-[#FAF9F5]">
                <td className="p-4 font-mono text-xs">{e.enquiryId}</td>
                <td className="p-4">
                  <div className="font-semibold text-[#0B2924]">{e.name}</div>
                  <div className="text-xs text-[#5C6661]">{e.phone}</div>
                </td>
                <td className="p-4 text-xs">{e.productName || 'General'} {e.variantName ? `(${e.variantName})` : ''}</td>
                <td className="p-4 text-xs capitalize">{String(e.source).replace(/_/g, ' ')}</td>
                <td className="p-4 text-xs text-[#5C6661]">{formatDate(e.createdAt)}</td>
                <td className="p-4"><StatusBadge status={e.status} /></td>
                <td className="p-4 text-right">
                  <button onClick={() => openDetail(e)} className="p-2 rounded-lg hover:bg-[#F5F2E9] text-[#123B32]"><Eye className="w-4 h-4" /></button>
                  <button onClick={async () => { if (!confirm('Delete enquiry?')) return; await adminApi.enquiries.remove(e._id); load(); }} className="p-2 rounded-lg hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {active && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#5C6661]">{active.enquiryId}</p>
                <h2 className="font-serif-display text-3xl text-[#0B2924]">{active.name}</h2>
                <p className="text-sm text-[#5C6661]">{active.phone} {active.email ? `· ${active.email}` : ''}</p>
              </div>
              <button onClick={() => setActive(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="rounded-xl bg-[#F5F2E9] p-4 text-sm space-y-1">
              <div><strong>Interested in:</strong> {active.productName || 'General'} {active.variantName ? `- ${active.variantName}` : ''}</div>
              <div><strong>Message:</strong> {active.message || '—'}</div>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="admin-label">Status</label>
                  <select className="admin-input" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="admin-label">Follow-up Date</label>
                  <input type="date" className="admin-input" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="admin-label">Add Internal Note</label>
                <textarea rows={2} className="admin-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Record call outcome or next step..." />
              </div>
              <button type="submit" className="btn-forest !py-2.5 !px-5 !text-xs">Update Enquiry</button>
            </form>

            {active.notes?.length > 0 && (
              <div className="border-t border-black/10 pt-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#5C6661]">Notes</h4>
                {active.notes.map((n, i) => (
                  <div key={i} className="text-xs p-3 rounded-xl bg-[#FAF9F5] border border-black/5">
                    <strong>{n.addedByName}:</strong> {n.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
