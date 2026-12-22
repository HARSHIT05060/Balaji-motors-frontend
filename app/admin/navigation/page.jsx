'use client';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';

const LOCATIONS = [
  { key: 'header', label: 'Header Menu' },
  { key: 'footer_quick', label: 'Footer Quick Links' },
  { key: 'footer_legal', label: 'Footer Legal Links' }
];

export default function NavigationAdminPage() {
  const toast = useToast();
  const [menus, setMenus] = useState({});
  const [activeLoc, setActiveLoc] = useState('header');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.navigation.list().then((res) => {
      const map = {};
      (res.data || []).forEach((m) => { map[m.location] = m; });
      setMenus(map);
    }).catch(() => {});
  }, []);

  const current = menus[activeLoc] || { location: activeLoc, title: activeLoc, items: [] };
  const updateItems = (items) => setMenus((prev) => ({ ...prev, [activeLoc]: { ...current, items } }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminApi.navigation.save(activeLoc, {
        title: current.title || activeLoc,
        items: current.items.map((item, i) => ({ ...item, order: i }))
      });
      toast?.success('Menu saved to MongoDB!');
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const move = (idx, dir) => {
    const arr = [...current.items];
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    updateItems(arr);
  };

  return (
    <AdminShell
      title="Navigation Menus"
      subtitle="Add, edit, reorder, enable/disable, or configure dropdown links"
      actions={
        <button disabled={saving} onClick={handleSave} className="btn-forest !py-2 !px-5 !text-xs">
          <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Menu'}
        </button>
      }
    >
      <div className="flex flex-wrap gap-2 mb-6">
        {LOCATIONS.map((loc) => (
          <button
            key={loc.key}
            onClick={() => setActiveLoc(loc.key)}
            className={`px-4 py-2 rounded-full text-xs font-label font-semibold transition ${
              activeLoc === loc.key ? 'bg-[#0B2924] text-[#C7F000]' : 'bg-white border border-black/10 text-[#49544F]'
            }`}
          >
            {loc.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-[#0B2924]/10 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-2xl">{LOCATIONS.find((l) => l.key === activeLoc)?.label}</h2>
          <button
            type="button"
            onClick={() => updateItems([...current.items, { label: 'New Link', url: '/', isExternal: false, isEnabled: true, order: current.items.length, children: [] }])}
            className="btn-outline-dark !py-1.5 !px-3.5 !text-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Add Menu Item
          </button>
        </div>

        <div className="space-y-3">
          {current.items.map((item, idx) => (
            <div key={idx} className="rounded-xl bg-[#FAF9F5] border border-[#0B2924]/10 p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <input className="admin-input md:col-span-4" value={item.label} placeholder="Label" onChange={(e) => {
                  const arr = [...current.items]; arr[idx] = { ...item, label: e.target.value }; updateItems(arr);
                }} />
                <input className="admin-input md:col-span-4" value={item.url} placeholder="/url" onChange={(e) => {
                  const arr = [...current.items]; arr[idx] = { ...item, url: e.target.value }; updateItems(arr);
                }} />
                <label className="md:col-span-1 flex items-center gap-1 text-xs">
                  <input type="checkbox" checked={item.isEnabled !== false} onChange={(e) => {
                    const arr = [...current.items]; arr[idx] = { ...item, isEnabled: e.target.checked }; updateItems(arr);
                  }} /> On
                </label>
                <label className="md:col-span-1 flex items-center gap-1 text-xs">
                  <input type="checkbox" checked={Boolean(item.isExternal)} onChange={(e) => {
                    const arr = [...current.items]; arr[idx] = { ...item, isExternal: e.target.checked }; updateItems(arr);
                  }} /> Ext
                </label>
                <div className="md:col-span-2 flex justify-end gap-1">
                  <button type="button" onClick={() => move(idx, -1)} className="p-1.5 rounded bg-white border border-black/10"><ArrowUp className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => move(idx, 1)} className="p-1.5 rounded bg-white border border-black/10"><ArrowDown className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => updateItems(current.items.filter((_, i) => i !== idx))} className="p-1.5 rounded text-red-600 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              {activeLoc === 'header' && (
                <div className="pl-4 border-l-2 border-[#123B32]/20 space-y-2">
                  {(item.children || []).map((c, ci) => (
                    <div key={ci} className="grid grid-cols-12 gap-2 items-center">
                      <input className="admin-input !py-1.5 !text-xs col-span-5" value={c.label} placeholder="Sub-item label" onChange={(e) => {
                        const arr = [...current.items];
                        const ch = [...(item.children || [])];
                        ch[ci] = { ...c, label: e.target.value };
                        arr[idx] = { ...item, children: ch };
                        updateItems(arr);
                      }} />
                      <input className="admin-input !py-1.5 !text-xs col-span-5" value={c.url} placeholder="/sub-url" onChange={(e) => {
                        const arr = [...current.items];
                        const ch = [...(item.children || [])];
                        ch[ci] = { ...c, url: e.target.value };
                        arr[idx] = { ...item, children: ch };
                        updateItems(arr);
                      }} />
                      <button type="button" onClick={() => {
                        const arr = [...current.items];
                        arr[idx] = { ...item, children: (item.children || []).filter((_, j) => j !== ci) };
                        updateItems(arr);
                      }} className="col-span-2 text-xs text-red-600 justify-self-end">Remove</button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const arr = [...current.items];
                      arr[idx] = { ...item, children: [...(item.children || []), { label: 'Sub Link', url: '/electric-vehicles', isEnabled: true, order: (item.children || []).length }] };
                      updateItems(arr);
                    }}
                    className="text-xs font-semibold text-[#123B32] hover:underline"
                  >
                    + Add dropdown sub-item
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
