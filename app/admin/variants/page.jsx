'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import StatusBadge from '@/components/admin/StatusBadge';
import { adminApi } from '@/services/adminApi';
import { formatINR } from '@/utils/format';

export default function VariantsOverviewPage() {
  const [variants, setVariants] = useState([]);
  useEffect(() => {
    adminApi.variants.listAll().then((r) => setVariants(r.data || [])).catch(() => {});
  }, []);

  return (
    <AdminShell title="Colour Variants" subtitle="All colour variants across products. Edit variant galleries inside each product editor.">
      <div className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-x-auto shadow-sm">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="border-b border-[#0B2924]/10 bg-[#FAF9F5] text-left text-[11px] font-label uppercase tracking-wider text-[#5C6661]">
              <th className="p-4">Variant</th>
              <th className="p-4">Parent Product</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Gallery Photos</th>
              <th className="p-4">Price Override</th>
              <th className="p-4">Availability</th>
              <th className="p-4 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B2924]/8">
            {variants.map((v) => (
              <tr key={v._id} className="hover:bg-[#FAF9F5]">
                <td className="p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full border border-black/15" style={{ backgroundColor: v.color?.hex || '#123B32' }} />
                    <span className="font-semibold text-[#0B2924]">{v.name}</span>
                  </div>
                </td>
                <td className="p-4 text-[#49544F]">{v.product?.name || '—'}</td>
                <td className="p-4 font-mono text-xs">{v.sku}</td>
                <td className="p-4">{(v.images || []).length} photo(s)</td>
                <td className="p-4">{v.pricing?.offerPrice || v.pricing?.regularPrice ? formatINR(v.pricing.offerPrice || v.pricing.regularPrice) : 'Uses base price'}</td>
                <td className="p-4"><StatusBadge status={v.availability} /></td>
                <td className="p-4 text-right">
                  {v.product?._id && (
                    <Link href={`/admin/products/${v.product._id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#123B32] hover:underline">
                      <Edit className="w-3.5 h-3.5" /> Edit in Product
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
