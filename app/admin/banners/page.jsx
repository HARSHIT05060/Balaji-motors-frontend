'use client';
import { useEffect, useState } from 'react';
import { Edit, ImageOff, Plus, Save, Trash2, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ImageUploader from '@/components/admin/ImageUploader';
import StatusBadge from '@/components/admin/StatusBadge';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';

const EMPTY = {
  title: '',
  placement: 'hero',
  eyebrow: '',
  heading: '',
  subtitle: '',
  buttonOneText: 'Explore Vehicles',
  buttonOneUrl: '/electric-vehicles',
  buttonTwoText: 'Book A Test Ride',
  buttonTwoUrl: '/book-test-ride',
  textAlignment: 'left',
  backgroundColor: '#0B2924',
  overlayOpacity: 0.3,
  displayOrder: 0,
  startDate: '',
  endDate: '',
  status: 'published',
  heroStyle: 'photo',
  desktopImage: { url: '', alt: '' },
  mobileImage: { url: '', alt: '' }
};

// The homepage shows the first published hero banner (lowest display order).
const liveHeroId = (items) =>
  items.filter((b) => b.placement === 'hero' && b.status === 'published').sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))[0]?._id;

export default function BannersAdminPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () => adminApi.banners.list({ limit: 50 }).then((r) => setItems(r.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { ...editing, startDate: editing.startDate || null, endDate: editing.endDate || null };
    try {
      if (editing._id) {
        await adminApi.banners.update(editing._id, payload);
        toast?.success('Banner updated!');
      } else {
        await adminApi.banners.create(payload);
        toast?.success('Banner created!');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const handleDelete = async (b) => {
    if (!confirm(`Delete banner "${b.title}"?`)) return;
    await adminApi.banners.remove(b._id);
    toast?.success('Banner deleted');
    load();
  };

  return (
    <AdminShell
      title="Banners"
      subtitle="Manage hero slider and promotional campaign banners with separate desktop & mobile images"
      actions={
        <button onClick={() => setEditing({ ...EMPTY, displayOrder: items.length })} className="btn-forest !py-2 !px-4 !text-xs">
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      }
    >
      <p className="text-sm text-[#5C6661] mb-5 max-w-3xl">
        The homepage shows <strong>one</strong> hero banner: the published one with the lowest display order. To swap campaigns, publish the other banner and give it a lower order, or set the current one to Draft.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((b) => (
          <div key={b._id} className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-hidden shadow-sm">
            <div className="aspect-[16/8] bg-[#0B2924] relative">
              {b.desktopImage?.url ? (
                <img src={b.desktopImage.url} alt={b.desktopImage.alt || b.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/55 text-sm">
                  <ImageOff className="w-6 h-6" /> No image yet — edit to upload one
                </div>
              )}
              <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#C7F000] text-[#0B2924] text-[10px] font-bold uppercase">{b.placement}</span>
                <StatusBadge status={b.status} />
                {b._id === liveHeroId(items) && <span className="px-2.5 py-0.5 rounded-full bg-[#F5A900] text-[#0B2924] text-[10px] font-bold uppercase">Live on homepage</span>}
                {b.placement === 'hero' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-black/55 text-white text-[10px] font-bold uppercase backdrop-blur">
                    {b.heroStyle === 'studio' ? 'Rotating models' : 'Full photo'}
                  </span>
                )}
              </div>
            </div>
            <div className="p-5 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif-display text-xl text-[#0B2924]">{b.heading}</h3>
                <p className="text-xs text-[#5C6661] mt-0.5">{b.title} · Order: {b.displayOrder}</p>
                {b.eyebrow && <p className="text-xs text-[#0B2924]/70 mt-2">{b.eyebrow}</p>}
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => setEditing({ ...b, startDate: b.startDate ? b.startDate.slice(0, 10) : '', endDate: b.endDate ? b.endDate.slice(0, 10) : '' })} className="p-2 rounded-lg hover:bg-[#F5F2E9] text-[#123B32]"><Edit className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(b)} className="p-2 rounded-lg hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-[28px] max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl">{editing._id ? 'Edit Banner' : 'New Banner'}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div><label className="admin-label">Internal Title *</label><input required className="admin-input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
              <div>
                <label className="admin-label">Placement</label>
                <select className="admin-input" value={editing.placement} onChange={(e) => setEditing({ ...editing, placement: e.target.value })}>
                  <option value="hero">Hero Slider</option>
                  <option value="promo">Promotional Banner</option>
                </select>
              </div>
              <div>
                <label className="admin-label">Status</label>
                <select className="admin-input" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
            {editing.placement === 'hero' && (
              <div>
                <label className="admin-label">Homepage hero style</label>
                <select className="admin-input" value={editing.heroStyle || 'photo'} onChange={(e) => setEditing({ ...editing, heroStyle: e.target.value })}>
                  <option value="studio">Rotating models — the featured vehicles with their specs (image is only the preview)</option>
                  <option value="photo">Full photo — the desktop / mobile image fills the hero</option>
                </select>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="admin-label">Eyebrow</label><input className="admin-input" value={editing.eyebrow || ''} onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })} /></div>
              <div><label className="admin-label">Heading *</label><input required className="admin-input" value={editing.heading} onChange={(e) => setEditing({ ...editing, heading: e.target.value })} /></div>
            </div>
            <div><label className="admin-label">Subtitle</label><textarea rows={2} className="admin-input" value={editing.subtitle || ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="admin-label">Button 1 Text</label><input className="admin-input" value={editing.buttonOneText || ''} onChange={(e) => setEditing({ ...editing, buttonOneText: e.target.value })} /></div>
              <div><label className="admin-label">Button 1 URL</label><input className="admin-input" value={editing.buttonOneUrl || ''} onChange={(e) => setEditing({ ...editing, buttonOneUrl: e.target.value })} /></div>
              <div><label className="admin-label">Button 2 Text</label><input className="admin-input" value={editing.buttonTwoText || ''} onChange={(e) => setEditing({ ...editing, buttonTwoText: e.target.value })} /></div>
              <div><label className="admin-label">Button 2 URL</label><input className="admin-input" value={editing.buttonTwoUrl || ''} onChange={(e) => setEditing({ ...editing, buttonTwoUrl: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div><label className="admin-label">Display Order</label><input type="number" className="admin-input" value={editing.displayOrder} onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })} /></div>
              <div><label className="admin-label">Start Date</label><input type="date" className="admin-input" value={editing.startDate || ''} onChange={(e) => setEditing({ ...editing, startDate: e.target.value })} /></div>
              <div><label className="admin-label">End Date</label><input type="date" className="admin-input" value={editing.endDate || ''} onChange={(e) => setEditing({ ...editing, endDate: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="admin-label">Desktop Banner Image</label>
                <ImageUploader folder="banners" label="Upload Desktop Image" onUploaded={(f) => setEditing({ ...editing, desktopImage: { url: f.url, publicId: f.publicId, alt: editing.heading } })} />
                {editing.desktopImage?.url && <img src={editing.desktopImage.url} alt="" className="h-24 rounded-xl object-cover" />}
              </div>
              <div className="space-y-2">
                <label className="admin-label">Mobile Banner Image</label>
                <ImageUploader folder="banners" label="Upload Mobile Image" onUploaded={(f) => setEditing({ ...editing, mobileImage: { url: f.url, publicId: f.publicId, alt: editing.heading } })} />
                {editing.mobileImage?.url && <img src={editing.mobileImage.url} alt="" className="h-24 rounded-xl object-cover" />}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-black/10">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-dark !py-2 !px-4 !text-xs">Cancel</button>
              <button type="submit" className="btn-forest !py-2 !px-5 !text-xs"><Save className="w-3.5 h-3.5" /> Save Banner</button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
