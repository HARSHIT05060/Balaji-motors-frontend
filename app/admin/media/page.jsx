'use client';
import { useCallback, useEffect, useState } from 'react';
import { Copy, FileText, Search, Trash2, Video } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ImageUploader from '@/components/admin/ImageUploader';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';

export default function MediaLibraryPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [mediaType, setMediaType] = useState('');

  const load = useCallback(() => {
    adminApi.media.list({ search, mediaType, limit: 80 }).then((r) => setItems(r.data || [])).catch(() => {});
  }, [search, mediaType]);

  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);

  const handleDelete = async (item) => {
    try {
      await adminApi.media.remove(item._id, false);
      toast?.success('File deleted');
      load();
    } catch (err) {
      if (err.status === 409 && confirm(`${err.message}`)) {
        await adminApi.media.remove(item._id, true);
        toast?.success('File force deleted');
        load();
      } else {
        toast?.error(err.message);
      }
    }
  };

  return (
    <AdminShell title="Media Library" subtitle="Upload images, videos, and PDF brochures hosted on Cloudinary or local fallback">
      <div className="space-y-6">
        <ImageUploader
          multiple
          accept="image/*,video/*,application/pdf"
          folder="library"
          label="Upload Images, Videos, or PDF Brochures"
          onUploaded={() => load()}
        />

        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#5C6661] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input className="admin-input !pl-10" placeholder="Search files..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="admin-input !w-auto" value={mediaType} onChange={(e) => setMediaType(e.target.value)}>
            <option value="">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="pdf">PDFs</option>
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {items.map((item) => (
            <div key={item._id} className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-hidden shadow-sm">
              <div className="aspect-[4/3] bg-[#0B2924] flex items-center justify-center text-white/70">
                {item.mediaType === 'image' ? (
                  <img src={item.url} alt={item.alt || item.originalName} className="w-full h-full object-cover" />
                ) : item.mediaType === 'video' ? (
                  <Video className="w-8 h-8" />
                ) : (
                  <FileText className="w-8 h-8" />
                )}
              </div>
              <div className="p-3 space-y-2">
                <div className="text-xs font-medium truncate">{item.originalName || item.filename}</div>
                <div className="flex items-center justify-between text-[10px] text-[#5C6661]">
                  <span className="uppercase">{item.mediaType}</span>
                  <span>{item.provider}</span>
                </div>
                <div className="flex gap-1.5 pt-1">
                  <button
                    onClick={() => { navigator.clipboard?.writeText(item.url); toast?.success('URL copied!'); }}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#F5F2E9] text-[11px] font-semibold hover:bg-[#EAE4D6]"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                  <button onClick={() => handleDelete(item)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
