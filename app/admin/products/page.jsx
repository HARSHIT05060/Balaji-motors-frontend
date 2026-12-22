'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit, Plus, Search, Trash2, ExternalLink, Eye, EyeOff } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import StatusBadge from '@/components/admin/StatusBadge';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';
import { formatINR, getProductMainImage } from '@/utils/format';

export default function AdminProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  // Website-wide switch: are prices shown to visitors? (Admin always sees them.)
  const [showPrices, setShowPrices] = useState(null);
  const [savingPrices, setSavingPrices] = useState(false);

  useEffect(() => {
    adminApi.settings.get().then((res) => setShowPrices(!!res.data?.showPrices)).catch(() => setShowPrices(false));
  }, []);

  const togglePrices = async () => {
    const next = !showPrices;
    const msg = next
      ? 'Show prices on the website?\n\nVisitors will see the starting price on vehicle cards, product pages and compare.'
      : 'Hide prices on the website?\n\nVisitors will be asked to call or visit the showroom for the price. Prices stay here in Admin.';
    if (!confirm(msg)) return;
    setSavingPrices(true);
    try {
      await adminApi.settings.update({ showPrices: next });
      setShowPrices(next);
      toast?.success(next ? 'Prices are now shown on the website' : 'Prices are now hidden on the website');
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setSavingPrices(false);
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.products.list({ search, status: statusFilter, limit: 100 });
      setProducts(res.data || []);
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const handleDelete = async (p) => {
    if (!confirm(`Delete "${p.name}" and all its variants?`)) return;
    await adminApi.products.remove(p._id);
    toast?.success('Product deleted');
    load();
  };

  return (
    <AdminShell
      title="All Products"
      subtitle="Manage electric vehicles, batteries, accessories, and colour variants"
      actions={
        <>
        <button
          type="button"
          onClick={togglePrices}
          disabled={showPrices === null || savingPrices}
          role="switch"
          aria-checked={!!showPrices}
          title={showPrices ? 'Visitors can see prices. Click to hide them.' : 'Prices are hidden from visitors. Click to show them.'}
          className={`inline-flex items-center gap-2.5 rounded-full border pl-3 pr-1.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
            showPrices ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800' : 'border-[#0B2924]/15 bg-white text-[#0B2924]'
          }`}
        >
          {showPrices ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          Prices on website: {showPrices === null ? '…' : showPrices ? 'Shown' : 'Hidden'}
          <span className={`relative w-9 h-5 rounded-full transition-colors ${showPrices ? 'bg-emerald-600' : 'bg-[#0B2924]/20'}`}>
            <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${showPrices ? 'translate-x-4' : ''}`} />
          </span>
        </button>
        <Link href="/admin/products/new" className="btn-forest !py-2 !px-4 !text-xs">
          <Plus className="w-4 h-4" /> Add Product
        </Link>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[#5C6661] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input className="admin-input !pl-10" placeholder="Search by name, SKU..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="admin-input !w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-x-auto shadow-sm">
        <table className="w-full min-w-[780px] text-sm">
          <thead>
            <tr className="border-b border-[#0B2924]/10 text-left text-[11px] font-label uppercase tracking-wider text-[#5C6661] bg-[#FAF9F5]">
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">
                Starting Price
                {showPrices === false && <span className="ml-1.5 normal-case tracking-normal font-medium text-[10px] text-[#5C6661]/80">(Admin only)</span>}
              </th>
              <th className="p-4">Variants</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B2924]/8">
            {loading ? (
              <tr><td colSpan={6} className="p-8 text-center text-[#5C6661]">Loading...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-[#5C6661]">No products found.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p._id} className="hover:bg-[#FAF9F5]/70">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img src={getProductMainImage(p)} alt={p.name} className="w-14 h-11 rounded-xl object-cover bg-[#0B2924] shrink-0" />
                      <div>
                        <div className="font-semibold text-[#0B2924]">{p.name}</div>
                        <div className="text-xs text-[#5C6661]">SKU: {p.sku} {p.featured ? '· Featured' : ''}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-[#49544F]">{p.category?.name || '—'}</td>
                  <td className="p-4 font-medium">{formatINR(p.pricing?.startingPrice || p.pricing?.offerPrice || p.pricing?.regularPrice)}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      {(p.variants || []).map((v) => (
                        <span key={v._id} className="w-4 h-4 rounded-full border border-black/15" style={{ backgroundColor: v.color?.hex || '#123B32' }} title={v.name} />
                      ))}
                      <span className="text-xs text-[#5C6661] ml-1">{(p.variants || []).length}</span>
                    </div>
                  </td>
                  <td className="p-4"><StatusBadge status={p.status} /></td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/electric-vehicles/${p.slug}`} target="_blank" className="p-2 rounded-lg hover:bg-[#F5F2E9] text-[#5C6661]" title="View live"><ExternalLink className="w-4 h-4" /></Link>
                      <Link href={`/admin/products/${p._id}`} className="p-2 rounded-lg hover:bg-[#F5F2E9] text-[#123B32]" title="Edit"><Edit className="w-4 h-4" /></Link>
                      <button onClick={() => handleDelete(p)} className="p-2 rounded-lg hover:bg-red-50 text-red-600" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
