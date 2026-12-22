'use client';
import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';

export default function SeoAdminPage() {
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.settings.get().then((res) => setSettings(res.data)).catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.settings.update({ seo: settings.seo });
      toast?.success('Global SEO updated!');
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <AdminShell title="SEO Management"><div className="p-8 text-sm text-[#5C6661]">Loading...</div></AdminShell>;

  return (
    <AdminShell title="SEO Management" subtitle="Configure default site metadata, verification tags, and analytics ID">
      <form onSubmit={handleSave} className="rounded-2xl bg-white border border-[#0B2924]/10 p-6 sm:p-8 max-w-2xl space-y-5">
        <div><label className="admin-label">Default Website Title</label><input className="admin-input" value={settings.seo?.siteTitle || ''} onChange={(e) => setSettings({ ...settings, seo: { ...settings.seo, siteTitle: e.target.value } })} /></div>
        <div><label className="admin-label">Default Meta Description</label><textarea rows={3} className="admin-input" value={settings.seo?.defaultDescription || ''} onChange={(e) => setSettings({ ...settings, seo: { ...settings.seo, defaultDescription: e.target.value } })} /></div>
        <div><label className="admin-label">Default Open Graph Image URL</label><input className="admin-input" value={settings.seo?.defaultOgImage || ''} onChange={(e) => setSettings({ ...settings, seo: { ...settings.seo, defaultOgImage: e.target.value } })} /></div>
        <div><label className="admin-label">Google Analytics ID (GA4)</label><input className="admin-input" placeholder="G-XXXXXXXXXX" value={settings.seo?.googleAnalyticsId || ''} onChange={(e) => setSettings({ ...settings, seo: { ...settings.seo, googleAnalyticsId: e.target.value } })} /></div>
        <div><label className="admin-label">Google Search Console Verification Code</label><input className="admin-input" value={settings.seo?.googleSearchConsoleCode || ''} onChange={(e) => setSettings({ ...settings, seo: { ...settings.seo, googleSearchConsoleCode: e.target.value } })} /></div>
        <button disabled={saving} type="submit" className="btn-forest"><Save className="w-4 h-4" /> Save SEO Settings</button>
      </form>
    </AdminShell>
  );
}
