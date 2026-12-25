'use client';
import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ImageUploader from '@/components/admin/ImageUploader';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';

export default function SettingsAdminPage() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.settings.get().then((res) => setForm(res.data)).catch((err) => toast?.error(err.message));
  }, [toast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminApi.settings.update(form);
      setForm(res.data);
      toast?.success('Website settings saved!');
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <AdminShell title="Website Settings"><div className="p-8 text-sm text-[#5C6661]">Loading settings...</div></AdminShell>;
  }

  return (
    <AdminShell
      title="Website Settings"
      subtitle="Business info, branding logo, contact numbers, maps, social links, and EMI defaults"
      actions={
        <button disabled={saving} onClick={handleSave} className="btn-forest !py-2 !px-5 !text-xs">
          <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Settings'}
        </button>
      }
    >
      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl bg-white border border-[#0B2924]/10 p-6 space-y-4">
          <h2 className="font-serif-display text-2xl text-[#0B2924]">General & Branding</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="admin-label">Business Name</label><input className="admin-input" value={form.businessName || ''} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></div>
            <div><label className="admin-label">Tagline</label><input className="admin-input" value={form.tagline || ''} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></div>
          </div>
          <div className="space-y-2">
            <label className="admin-label">Brand Logo (optional override)</label>
            <ImageUploader folder="branding" onUploaded={(f) => setForm({ ...form, logo: { url: f.url, publicId: f.publicId } })} />
            {form.logo?.url && <img src={form.logo.url} alt="Logo" className="h-12 object-contain mt-2 bg-[#0B2924] p-2 rounded-xl" />}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="admin-label">Hero Display Mode</label><select className="admin-input" value={form.header?.heroDisplayMode || 'slider'} onChange={(e) => setForm({ ...form, header: { ...form.header, heroDisplayMode: e.target.value } })}><option value="slider">Slider Mode</option><option value="single">Single Banner Mode</option></select></div>
            <div><label className="admin-label">Header Primary CTA Text</label><input className="admin-input" value={form.header?.ctaText || ''} onChange={(e) => setForm({ ...form, header: { ...form.header, ctaText: e.target.value } })} /></div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#0B2924]/10 p-6 space-y-4">
          <h2 className="font-serif-display text-2xl text-[#0B2924]">Showroom & Contact</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="admin-label">Contact Phone</label><input className="admin-input" placeholder="+91 99786 55591" value={form.contactPhone || ''} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} /></div>
            <div><label className="admin-label">Alternate Phone (optional)</label><input className="admin-input" value={form.alternatePhone || ''} onChange={(e) => setForm({ ...form, alternatePhone: e.target.value })} /></div>
            <div><label className="admin-label">WhatsApp Number (digits w/ country code)</label><input className="admin-input" value={form.whatsappNumber || ''} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} /></div>
            <div><label className="admin-label">Contact Email</label><input className="admin-input" value={form.contactEmail || ''} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></div>
          </div>
          <div><label className="admin-label">Full Showroom Address</label><textarea rows={2} className="admin-input" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="admin-label">Working Hours</label><input className="admin-input" value={form.workingHours || ''} onChange={(e) => setForm({ ...form, workingHours: e.target.value })} /></div>
            <div><label className="admin-label">Google Maps Embed URL</label><input className="admin-input" placeholder="https://www.google.com/maps/embed?..." value={form.googleMapsEmbedUrl || ''} onChange={(e) => setForm({ ...form, googleMapsEmbedUrl: e.target.value })} /></div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#0B2924]/10 p-6 space-y-4">
          <h2 className="font-serif-display text-2xl text-[#0B2924]">Social Media & Footer</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="admin-label">Instagram URL</label><input className="admin-input" value={form.social?.instagram || ''} onChange={(e) => setForm({ ...form, social: { ...form.social, instagram: e.target.value } })} /></div>
            <div><label className="admin-label">Facebook URL</label><input className="admin-input" value={form.social?.facebook || ''} onChange={(e) => setForm({ ...form, social: { ...form.social, facebook: e.target.value } })} /></div>
            <div><label className="admin-label">YouTube URL</label><input className="admin-input" value={form.social?.youtube || ''} onChange={(e) => setForm({ ...form, social: { ...form.social, youtube: e.target.value } })} /></div>
            <div><label className="admin-label">LinkedIn URL</label><input className="admin-input" value={form.social?.linkedin || ''} onChange={(e) => setForm({ ...form, social: { ...form.social, linkedin: e.target.value } })} /></div>
          </div>
          <div><label className="admin-label">Footer About Text</label><textarea rows={2} className="admin-input" value={form.footer?.aboutText || ''} onChange={(e) => setForm({ ...form, footer: { ...form.footer, aboutText: e.target.value } })} /></div>
          <div><label className="admin-label">Copyright Text</label><input className="admin-input" value={form.footer?.copyrightText || ''} onChange={(e) => setForm({ ...form, footer: { ...form.footer, copyrightText: e.target.value } })} /></div>
        </div>

        <div className="rounded-2xl bg-white border border-[#0B2924]/10 p-6 space-y-4">
          <h2 className="font-serif-display text-2xl text-[#0B2924]">EMI Calculator Defaults</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="admin-label">Default Interest Rate (%)</label><input type="number" step="0.1" className="admin-input" value={form.emiDefaults?.interestRate ?? 9.5} onChange={(e) => setForm({ ...form, emiDefaults: { ...form.emiDefaults, interestRate: Number(e.target.value) } })} /></div>
            <div><label className="admin-label">Default Tenure (months)</label><input type="number" className="admin-input" value={form.emiDefaults?.defaultTenure ?? 36} onChange={(e) => setForm({ ...form, emiDefaults: { ...form.emiDefaults, defaultTenure: Number(e.target.value) } })} /></div>
            <div><label className="admin-label">Min Down Payment (%)</label><input type="number" className="admin-input" value={form.emiDefaults?.minDownPaymentPercent ?? 10} onChange={(e) => setForm({ ...form, emiDefaults: { ...form.emiDefaults, minDownPaymentPercent: Number(e.target.value) } })} /></div>
          </div>
          <div><label className="admin-label">Disclaimer</label><input className="admin-input" value={form.emiDefaults?.disclaimer || ''} onChange={(e) => setForm({ ...form, emiDefaults: { ...form.emiDefaults, disclaimer: e.target.value } })} /></div>
        </div>
      </form>
    </AdminShell>
  );
}
