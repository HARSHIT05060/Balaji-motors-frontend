'use client';
import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import StatusBadge from '@/components/admin/StatusBadge';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/utils/format';

const STATUSES = ['new', 'contacted', 'scheduled', 'completed', 'cancelled'];

export default function BookingsAdminPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);

  const load = () => adminApi.bookings.list({ limit: 100 }).then((r) => setItems(r.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const changeStatus = async (id, status) => {
    await adminApi.bookings.update(id, { status });
    toast?.success('Booking status updated');
    load();
  };

  return (
    <AdminShell title="Test Ride Bookings" subtitle="Manage showroom test ride appointments and statuses">
      <div className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-x-auto shadow-sm">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-[#0B2924]/10 bg-[#FAF9F5] text-left text-[11px] font-label uppercase tracking-wider text-[#5C6661]">
              <th className="p-4">Booking ID</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Vehicle / Variant</th>
              <th className="p-4">Preferred Slot</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B2924]/8">
            {items.map((b) => (
              <tr key={b._id} className="hover:bg-[#FAF9F5]">
                <td className="p-4 font-mono text-xs">{b.bookingId}</td>
                <td className="p-4">
                  <div className="font-semibold text-[#0B2924]">{b.name}</div>
                  <div className="text-xs text-[#5C6661]">{b.phone} {b.city ? `· ${b.city}` : ''}</div>
                </td>
                <td className="p-4 text-xs">{b.productName || 'Any'} {b.variantName ? `(${b.variantName})` : ''}</td>
                <td className="p-4 text-xs font-medium">{formatDate(b.preferredDate)} · {b.preferredTime}</td>
                <td className="p-4"><StatusBadge status={b.status} /></td>
                <td className="p-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <select className="admin-input !py-1.5 !text-xs !w-auto" value={b.status} onChange={(e) => changeStatus(b._id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={async () => { if (!confirm('Delete booking?')) return; await adminApi.bookings.remove(b._id); load(); }} className="p-2 rounded-lg text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
