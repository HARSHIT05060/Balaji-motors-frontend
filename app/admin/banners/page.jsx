'use client';
import { useEffect, useState } from 'react';
import { Edit, ImageOff, Info, Plus, Radio, Save, Trash2, X } from 'lucide-react';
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
  buttonTwoText: 'Book a Test Ride',
  buttonTwoUrl: '/book-test-ride',
  textAlignment: 'left',
  backgroundColor: '#0B2924',
  overlayOpacity: 0.3,
  displayOrder: 0,
  startDate: '',
  endDate: '',
  status: 'draft',
  heroStyle: 'photo',
  desktopImage: { url: '', alt: '' },
  mobileImage: { url: '', alt: '' }
};

// Fields the API manages itself; sending them back on update is pointless.
const READ_ONLY = ['_id', '__v', 'createdAt', 'updatedAt'];

const today = () => new Date().toISOString().slice(0, 10);
const isScheduledNow = (b) => {
  const now = new Date();
  return (!b.startDate || new Date(b.startDate) <= now) && (!b.endDate || new Date(b.endDate) >= now);
};

// Mirrors the API: the homepage shows the published, in-date hero with the lowest display order.
const liveHeroId = (items) =>
  items
    .filter((b) => b.placement === 'hero' && b.status === 'published' && isScheduledNow(b))
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))[0]?._id;

export default function BannersAdminPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  // Only hero banners: nothing on the website shows the old "promo" placement.
  const load = () =>
    adminApi.banners
      .list({ limit: 50, placement: 'hero' })
      .then((r) => { setItems(r.data || []); return r.data || []; })
      .catch((err) => { toast?.error(err.message); return []; });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (fields) => setEditing((prev) => ({ ...prev, ...fields }));

  // An uploaded photo (computer or phone) only shows in "Full photo" style, so switch to it.
  const setImage = (key, file) =>
    setEditing((prev) => ({
      ...prev,
      [key]: { url: file.url, publicId: file.publicId || '', alt: prev.heading || prev.title || '' },
      ...(prev.heroStyle === 'studio' ? { heroStyle: 'photo' } : {})
    }));

  // Publish this banner and put it before every other one, so it is the one the homepage shows.
  const makeLive = async (banner) => {
    setBusy(true);
    try {
      const others = items.filter((b) => b._id !== banner._id).sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      await adminApi.banners.update(banner._id, { status: 'published', displayOrder: 0, startDate: null, endDate: null });
      await Promise.all(others.map((b, i) => (b.displayOrder === i + 1 ? null : adminApi.banners.update(b._id, { displayOrder: i + 1 }))));
      await load();
      toast?.success(`"${banner.heading}" is now on the homepage`);
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { ...editing, placement: 'hero' };
    READ_ONLY.forEach((k) => delete payload[k]);
    payload.startDate = editing.startDate || null;
    // a date picked as "end" means through the end of that day
    payload.endDate = editing.endDate ? new Date(`${editing.endDate}T23:59:59`).toISOString() : null;
    setBusy(true);
    try {
      const res = editing._id ? await adminApi.banners.update(editing._id, payload) : await adminApi.banners.create(payload);
      const saved = res.data;
      setEditing(null);
      const list = await load();
      const live = liveHeroId(list) === saved?._id;
      if (live) toast?.success('Saved — this banner is live on the homepage.');
      else if (saved?.status !== 'published') toast?.success('Saved as draft. Use "Show on homepage" when you want it live.');
      else toast?.success('Saved. Another banner is on the homepage — use "Show on homepage" to switch.');
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (b) => {
    if (!confirm(`Delete banner "${b.title}"?`)) return;
    try {
      await adminApi.banners.remove(b._id);
      toast?.success('Banner deleted');
      load();
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const liveId = liveHeroId(items);

  return (
    <AdminShell
      title="Homepage Banners"
      subtitle="The big banner at the top of the homepage"
      actions={
        <button onClick={() => setEditing({ ...EMPTY, displayOrder: items.length + 1 })} className="btn-forest !py-2 !px-4 !text-xs">
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      }
    >
      <p className="text-sm text-[#5C6661] mb-5 max-w-3xl">
        The homepage shows <strong>one</strong> banner at a time — the one marked <strong>Live on homepage</strong>. Keep other campaigns ready here and press <strong>Show on homepage</strong> to switch. Changes appear on the website within a few seconds.
      </p>
      {!liveId && items.length > 0 && (
        <p className="mb-5 max-w-3xl rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-950">
          No banner is live, so the homepage is showing the standard banner. Press <strong>Show on homepage</strong> on one of them.
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((b) => {
          const live = b._id === liveId;
          return (
            <div key={b._id} className={`rounded-2xl bg-white border overflow-hidden shadow-sm ${live ? 'border-[#F5A900] ring-2 ring-[#F5A900]/40' : 'border-[#0B2924]/10'}`}>
              <div className="aspect-[16/8] bg-[#0B2924] relative">
                {b.desktopImage?.url ? (
                  <img src={b.desktopImage.url} alt={b.desktopImage.alt || b.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/55 text-sm">
                    <ImageOff className="w-6 h-6" /> No image yet — edit to upload one
                  </div>
                )}
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  <StatusBadge status={b.status} />
                  {live && <span className="px-2.5 py-0.5 rounded-full bg-[#F5A900] text-[#0B2924] text-[10px] font-bold uppercase">Live on homepage</span>}
                  {b.status === 'published' && !isScheduledNow(b) && (
                    <span className="px-2.5 py-0.5 rounded-full bg-white/90 text-[#0B2924] text-[10px] font-bold uppercase">Outside its dates</span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-full bg-black/55 text-white text-[10px] font-bold uppercase backdrop-blur">
                    {b.heroStyle === 'studio' ? 'Rotating models' : 'Full photo'}
                  </span>
                </div>
              </div>
              <div className="p-5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-serif-display text-xl text-[#0B2924]">{b.heading}</h3>
                  <p className="text-xs text-[#5C6661] mt-0.5">{b.title}</p>
                  {b.heroStyle === 'studio' && <p className="text-xs text-[#5C6661] mt-1.5">The homepage rotates your featured vehicles. This picture is only a preview.</p>}
                  {!live && (
                    <button disabled={busy} onClick={() => makeLive(b)} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0B2924] text-[#C7F000] px-3.5 py-1.5 text-xs font-semibold hover:bg-[#123B32] disabled:opacity-50">
                      <Radio className="w-3.5 h-3.5" /> Show on homepage
                    </button>
                  )}
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button aria-label={`Edit ${b.title}`} onClick={() => setEditing({ ...b, startDate: b.startDate ? b.startDate.slice(0, 10) : '', endDate: b.endDate ? b.endDate.slice(0, 10) : '' })} className="p-2 rounded-lg hover:bg-[#F5F2E9] text-[#123B32]"><Edit className="w-4 h-4" /></button>
                  <button aria-label={`Delete ${b.title}`} onClick={() => handleDelete(b)} className="p-2 rounded-lg hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-[28px] max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl">{editing._id ? 'Edit Banner' : 'New Banner'}</h2>
              <button type="button" aria-label="Close" onClick={() => setEditing(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="admin-label">Name (only you see this) *</label><input required className="admin-input" placeholder="e.g. Diwali offer" value={editing.title} onChange={(e) => patch({ title: e.target.value })} /></div>
              <div>
                <label className="admin-label">Status</label>
                <select className="admin-input" value={editing.status} onChange={(e) => patch({ status: e.target.value })}>
                  <option value="published">Published</option>
                  <option value="draft">Draft (hidden)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="admin-label">What the banner shows</label>
              <select className="admin-input" value={editing.heroStyle || 'photo'} onChange={(e) => patch({ heroStyle: e.target.value })}>
                <option value="photo">Full photo — your uploaded image fills the banner</option>
                <option value="studio">Rotating models — the featured vehicles with their specs</option>
              </select>
              {editing.heroStyle === 'studio' && (
                <p className="mt-2 flex gap-2 text-xs text-[#5C6661]"><Info className="w-3.5 h-3.5 shrink-0 mt-0.5" /> The images below are only a preview here. Upload a new one, or choose "Full photo", to show your own photo on the homepage.</p>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="admin-label">Small text above the heading</label><input className="admin-input" value={editing.eyebrow || ''} onChange={(e) => patch({ eyebrow: e.target.value })} /></div>
              <div><label className="admin-label">Heading *</label><input required className="admin-input" value={editing.heading} onChange={(e) => patch({ heading: e.target.value })} /></div>
            </div>
            <div><label className="admin-label">Subtitle</label><textarea rows={2} className="admin-input" value={editing.subtitle || ''} onChange={(e) => patch({ subtitle: e.target.value })} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="admin-label">Button 1 Text</label><input className="admin-input" value={editing.buttonOneText || ''} onChange={(e) => patch({ buttonOneText: e.target.value })} /></div>
              <div><label className="admin-label">Button 1 Link</label><input className="admin-input" placeholder="/electric-vehicles" value={editing.buttonOneUrl || ''} onChange={(e) => patch({ buttonOneUrl: e.target.value })} /></div>
              <div><label className="admin-label">Button 2 Text</label><input className="admin-input" value={editing.buttonTwoText || ''} onChange={(e) => patch({ buttonTwoText: e.target.value })} /></div>
              <div><label className="admin-label">Button 2 Link</label><input className="admin-input" placeholder="/book-test-ride" value={editing.buttonTwoUrl || ''} onChange={(e) => patch({ buttonTwoUrl: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="admin-label">Show from (optional)</label><input type="date" className="admin-input" value={editing.startDate || ''} onChange={(e) => patch({ startDate: e.target.value })} /></div>
              <div><label className="admin-label">Show until (optional)</label><input type="date" min={editing.startDate || today()} className="admin-input" value={editing.endDate || ''} onChange={(e) => patch({ endDate: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="admin-label">Computer image (wide, 2400 × 1200)</label>
                <ImageUploader folder="banners" label="Upload Computer Image" onUploaded={(f) => setImage('desktopImage', f)} />
                {editing.desktopImage?.url && <img src={editing.desktopImage.url} alt="" className="h-24 rounded-xl object-cover" />}
              </div>
              <div className="space-y-2">
                <label className="admin-label">Phone image (tall, 1080 × 1500)</label>
                <ImageUploader folder="banners" label="Upload Phone Image" onUploaded={(f) => setImage('mobileImage', f)} />
                {editing.mobileImage?.url && <img src={editing.mobileImage.url} alt="" className="h-24 rounded-xl object-cover" />}
                <p className="text-xs text-[#5C6661]">Optional — phones use the computer image if this is empty.</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-black/10">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-dark !py-2 !px-4 !text-xs">Cancel</button>
              <button type="submit" disabled={busy} className="btn-forest !py-2 !px-5 !text-xs disabled:opacity-50"><Save className="w-3.5 h-3.5" /> {busy ? 'Saving…' : 'Save Banner'}</button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
