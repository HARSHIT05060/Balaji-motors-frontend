'use client';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi } from '@/services/adminApi';
import { formatDate } from '@/utils/format';

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  useEffect(() => {
    adminApi.activityLogs({ limit: 100 }).then((r) => setLogs(r.data || [])).catch(() => {});
  }, []);

  return (
    <AdminShell title="Activity Logs" subtitle="Audit trail of admin logins, content updates, and lead actions">
      <div className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-x-auto shadow-sm">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="border-b border-[#0B2924]/10 bg-[#FAF9F5] text-left text-[11px] font-label uppercase tracking-wider text-[#5C6661]">
              <th className="p-4">Admin</th>
              <th className="p-4">Action</th>
              <th className="p-4">Module</th>
              <th className="p-4">Target / Details</th>
              <th className="p-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B2924]/8">
            {logs.map((l) => (
              <tr key={l._id}>
                <td className="p-4 font-semibold">{l.adminName}</td>
                <td className="p-4 font-mono text-xs">{l.action}</td>
                <td className="p-4">{l.module}</td>
                <td className="p-4 text-xs text-[#5C6661]">{l.targetLabel} {l.details ? `— ${l.details}` : ''}</td>
                <td className="p-4 text-xs text-[#5C6661]">{formatDate(l.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
