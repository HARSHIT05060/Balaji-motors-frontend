'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  CalendarCheck,
  FolderTree,
  Inbox,
  MessageSquareQuote,
  Package,
  Plus,
  Sparkles
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import StatusBadge from '@/components/admin/StatusBadge';
import { adminApi } from '@/services/adminApi';
import { formatDate } from '@/utils/format';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .dashboard()
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const cards = [
    { label: 'Total Products', value: stats.totalProducts ?? '—', sub: `${stats.publishedProducts ?? 0} published · ${stats.draftProducts ?? 0} draft`, icon: Package, href: '/admin/products' },
    { label: 'Categories', value: stats.totalCategories ?? '—', sub: 'Active vehicle groups', icon: FolderTree, href: '/admin/categories' },
    { label: 'Total Enquiries', value: stats.totalEnquiries ?? '—', sub: `${stats.newEnquiries ?? 0} new awaiting follow-up`, icon: Inbox, href: '/admin/enquiries' },
    { label: 'Test Rides', value: stats.totalBookings ?? '—', sub: `${stats.scheduledBookings ?? 0} scheduled slots`, icon: CalendarCheck, href: '/admin/bookings' },
    { label: 'Testimonials', value: stats.totalTestimonials ?? '—', sub: 'Customer reviews', icon: MessageSquareQuote, href: '/admin/testimonials' },
    { label: 'Banners & Blogs', value: `${stats.publishedBanners ?? 0} / ${stats.publishedBlogs ?? 0}`, sub: 'Published banners / posts', icon: Sparkles, href: '/admin/banners' }
  ];

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Live overview of your dealership catalog, leads, and CMS activity"
      actions={
        <>
          <Link href="/admin/homepage-sections" className="btn-outline-dark !py-2 !px-4 !text-xs">Manage Homepage</Link>
          <Link href="/admin/products/new" className="btn-forest !py-2 !px-4 !text-xs">
            <Plus className="w-3.5 h-3.5" /> Add Product
          </Link>
        </>
      }
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="rounded-2xl bg-white border border-[#0B2924]/10 p-6 hover:border-[#123B32]/40 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-xs font-label font-semibold uppercase tracking-wider text-[#5C6661]">{c.label}</span>
                <div className="w-9 h-9 rounded-xl bg-[#0B2924] text-[#C7F000] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif-display text-4xl text-[#0B2924] mb-1">{loading ? '...' : c.value}</div>
              <div className="text-xs text-[#5C6661]">{c.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* Recent Enquiries & Test Rides */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#0B2924]/10 flex items-center justify-between">
            <h2 className="font-serif-display text-xl text-[#0B2924]">Recent Enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs font-semibold text-[#123B32] hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-[#0B2924]/8">
            {(data?.recentEnquiries || []).length === 0 ? (
              <p className="p-6 text-sm text-[#5C6661]">No enquiries yet.</p>
            ) : (
              data.recentEnquiries.map((e) => (
                <div key={e._id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{e.name}</div>
                    <div className="text-xs text-[#5C6661] truncate">{e.phone} · {e.productName || e.source}</div>
                  </div>
                  <StatusBadge status={e.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#0B2924]/10 flex items-center justify-between">
            <h2 className="font-serif-display text-xl text-[#0B2924]">Recent Test Ride Bookings</h2>
            <Link href="/admin/bookings" className="text-xs font-semibold text-[#123B32] hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-[#0B2924]/8">
            {(data?.recentBookings || []).length === 0 ? (
              <p className="p-6 text-sm text-[#5C6661]">No test ride requests yet.</p>
            ) : (
              data.recentBookings.map((b) => (
                <div key={b._id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{b.name}</div>
                    <div className="text-xs text-[#5C6661] truncate">{b.productName || 'General'} · {formatDate(b.preferredDate)} ({b.preferredTime})</div>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-hidden">
        <div className="px-6 py-4 border-b border-[#0B2924]/10 flex items-center justify-between">
          <h2 className="font-serif-display text-xl text-[#0B2924] inline-flex items-center gap-2">
            <Activity className="w-4 h-4" /> Recent CMS Activity
          </h2>
          <Link href="/admin/activity-logs" className="text-xs font-semibold text-[#123B32] hover:underline">Full log</Link>
        </div>
        <div className="divide-y divide-[#0B2924]/8">
          {(data?.recentActivity || []).length === 0 ? (
            <p className="p-6 text-sm text-[#5C6661]">Activity logs appear here as you manage content.</p>
          ) : (
            data.recentActivity.map((log) => (
              <div key={log._id} className="px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <strong className="text-[#0B2924]">{log.adminName}</strong>{' '}
                  <span className="text-[#5C6661]">{log.action} in {log.module}</span>{' '}
                  {log.targetLabel && <span className="font-medium text-[#123B32]">({log.targetLabel})</span>}
                </div>
                <span className="text-[#5C6661]">{formatDate(log.createdAt)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminShell>
  );
}
