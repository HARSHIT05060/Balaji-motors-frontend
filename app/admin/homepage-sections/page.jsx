'use client';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit, Eye, EyeOff, GripVertical, Plus, Save, Trash2, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ImageUploader from '@/components/admin/ImageUploader';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';

const SECTION_TYPES = [
  'hero_banner',
  'brand_story',
  'featured_products',
  'category_grid',
  'product_showcase',
  'feature_cards',
  'why_choose_us',
  'promo_banner',
  'testimonials',
  'gallery',
  'faq',
  'contact_cta',
  'smart_ecosystem',
  'showroom_experience',
  'image_text',
  'video_section'
];

export default function HomepageSectionsAdminPage() {
  const toast = useToast();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.homepageSections.list({ limit: 100 });
      setSections(res.data || []);
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const persistOrder = async (nextList) => {
    setSections(nextList);
    try {
      await adminApi.homepageSections.reorder(
        nextList.map((s, i) => ({ id: s._id, order: i })),
        'displayOrder'
      );
      toast?.success('Homepage section order saved!');
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const move = (idx, dir) => {
    const next = [...sections];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    persistOrder(next);
  };

  const handleDrop = (targetIdx) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const next = [...sections];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    setDragIdx(null);
    persistOrder(next);
  };

  const toggleEnabled = async (sec) => {
    try {
      const res = await adminApi.homepageSections.update(sec._id, { isEnabled: !sec.isEnabled });
      setSections((prev) => prev.map((s) => (s._id === sec._id ? res.data : s)));
      toast?.success(`${sec.title} ${res.data.isEnabled ? 'enabled' : 'hidden'}`);
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    try {
      if (editing._id) {
        const res = await adminApi.homepageSections.update(editing._id, editing);
        setSections((prev) => prev.map((s) => (s._id === editing._id ? res.data : s)));
        toast?.success('Section updated!');
      } else {
        const res = await adminApi.homepageSections.create({ ...editing, displayOrder: sections.length });
        setSections((prev) => [...prev, res.data]);
        toast?.success('Section added!');
      }
      setEditing(null);
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const handleDelete = async (sec) => {
    if (!confirm(`Delete section "${sec.title}"?`)) return;
    await adminApi.homepageSections.remove(sec._id);
    setSections((prev) => prev.filter((s) => s._id !== sec._id));
    toast?.success('Section deleted');
  };

  return (
    <AdminShell
      title="Homepage Sections"
      subtitle="Drag and drop to reorder sections live on the public homepage"
      actions={
        <button
          onClick={() => setEditing({ key: `section-${Date.now()}`, title: '', type: 'image_text', eyebrow: '', heading: '', subtitle: '', description: '', ctaText: '', ctaUrl: '', image: { url: '', alt: '' }, isEnabled: true })}
          className="btn-forest !py-2 !px-4 !text-xs"
        >
          <Plus className="w-4 h-4" /> Add Section
        </button>
      }
    >
      {loading ? (
        <div className="p-10 text-center text-sm text-[#5C6661]">Loading sections...</div>
      ) : (
        <div className="space-y-3">
          {sections.map((sec, idx) => (
            <div
              key={sec._id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(idx)}
              className={`rounded-2xl bg-white border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 transition cursor-move ${
                sec.isEnabled ? 'border-[#0B2924]/12' : 'border-dashed border-stone-300 opacity-65'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <GripVertical className="w-5 h-5 text-[#A4ACA7] shrink-0" />
                <div className="w-8 h-8 rounded-full bg-[#0B2924] text-[#C7F000] text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-[#0B2924] truncate">{sec.title}</div>
                  <div className="text-xs text-[#5C6661] truncate">
                    Type: <code className="bg-[#F5F2E9] px-1.5 py-0.5 rounded">{sec.type}</code>
                    {sec.heading ? ` · “${sec.heading}”` : ''}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button onClick={() => move(idx, -1)} className="p-2 rounded-xl hover:bg-[#F5F2E9]" title="Move up"><ArrowUp className="w-4 h-4" /></button>
                <button onClick={() => move(idx, 1)} className="p-2 rounded-xl hover:bg-[#F5F2E9]" title="Move down"><ArrowDown className="w-4 h-4" /></button>
                <button onClick={() => toggleEnabled(sec)} className={`p-2 rounded-xl ${sec.isEnabled ? 'text-emerald-700 hover:bg-emerald-50' : 'text-stone-500 hover:bg-stone-100'}`} title="Toggle visibility">
                  {sec.isEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button onClick={() => setEditing({ ...sec, image: sec.image || { url: '', alt: '' } })} className="p-2 rounded-xl text-[#123B32] hover:bg-[#F5F2E9]" title="Edit"><Edit className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(sec)} className="p-2 rounded-xl text-red-600 hover:bg-red-50" title="Delete"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSaveModal} className="bg-white rounded-[28px] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl text-[#0B2924]">{editing._id ? 'Edit Section' : 'Add Section'}</h2>
              <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-stone-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Internal Title *</label>
                <input required className="admin-input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div>
                <label className="admin-label">Section Type</label>
                <select className="admin-input" value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })}>
                  {SECTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Eyebrow</label>
                <input className="admin-input" value={editing.eyebrow || ''} onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })} />
              </div>
              <div>
                <label className="admin-label">Heading</label>
                <input className="admin-input" value={editing.heading || ''} onChange={(e) => setEditing({ ...editing, heading: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="admin-label">Subtitle</label>
              <textarea rows={2} className="admin-input" value={editing.subtitle || ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
            </div>
            <div>
              <label className="admin-label">Description</label>
              <textarea rows={3} className="admin-input" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">CTA Button Text</label>
                <input className="admin-input" value={editing.ctaText || ''} onChange={(e) => setEditing({ ...editing, ctaText: e.target.value })} />
              </div>
              <div>
                <label className="admin-label">CTA Button URL</label>
                <input className="admin-input" value={editing.ctaUrl || ''} onChange={(e) => setEditing({ ...editing, ctaUrl: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="admin-label">Section Image</label>
              <ImageUploader folder="sections" onUploaded={(f) => setEditing({ ...editing, image: { url: f.url, publicId: f.publicId, alt: editing.heading || '' } })} />
              {editing.image?.url && <img src={editing.image.url} alt="" className="h-28 rounded-xl object-cover mt-2" />}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-black/10">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-dark !py-2 !px-4 !text-xs">Cancel</button>
              <button type="submit" className="btn-forest !py-2 !px-5 !text-xs"><Save className="w-3.5 h-3.5" /> Save Section</button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
