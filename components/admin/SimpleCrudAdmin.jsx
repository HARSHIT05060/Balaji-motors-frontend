'use client';
import { useEffect, useState } from 'react';
import { Edit, Plus, Save, Trash2, X } from 'lucide-react';
import AdminShell from './AdminShell';
import ImageUploader from './ImageUploader';
import StatusBadge from './StatusBadge';
import { useToast } from '@/context/ToastContext';

export default function SimpleCrudAdmin({
  title,
  subtitle,
  api,
  fields = [],
  columns = [],
  emptyItem = {},
  folder = 'general',
  singularLabel = 'Item'
}) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.list({ limit: 100 });
      setItems(res.data || []);
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const setFieldValue = (obj, path, val) => {
    const parts = path.split('.');
    const clone = structuredClone(obj);
    let cur = clone;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = val;
    return clone;
  };

  const getFieldValue = (obj, path) => {
    return path.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing._id) {
        await api.update(editing._id, editing);
        toast?.success(`${singularLabel} updated!`);
      } else {
        await api.create(editing);
        toast?.success(`${singularLabel} created!`);
      }
      setEditing(null);
      load();
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete this ${singularLabel.toLowerCase()}?`)) return;
    try {
      await api.remove(item._id);
      toast?.success(`${singularLabel} deleted`);
      load();
    } catch (err) {
      toast?.error(err.message);
    }
  };

  return (
    <AdminShell
      title={title}
      subtitle={subtitle}
      actions={
        <button onClick={() => setEditing(structuredClone(emptyItem))} className="btn-forest !py-2 !px-4 !text-xs">
          <Plus className="w-4 h-4" /> Add {singularLabel}
        </button>
      }
    >
      <div className="rounded-2xl bg-white border border-[#0B2924]/10 overflow-x-auto shadow-sm">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-[#0B2924]/10 bg-[#FAF9F5] text-left text-[11px] font-label uppercase tracking-wider text-[#5C6661]">
              {columns.map((c) => <th key={c.label} className="p-4">{c.label}</th>)}
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B2924]/8">
            {loading ? (
              <tr><td colSpan={columns.length + 1} className="p-8 text-center text-[#5C6661]">Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={columns.length + 1} className="p-8 text-center text-[#5C6661]">No records yet. Click “Add {singularLabel}”.</td></tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="hover:bg-[#FAF9F5]">
                  {columns.map((c) => {
                    const val = c.render ? c.render(item) : getFieldValue(item, c.key);
                    return (
                      <td key={c.label} className="p-4">
                        {c.type === 'image' ? (
                          <img src={val || '/images/brand/emblem-dark.png'} alt="" className="w-14 h-10 rounded-lg object-cover bg-[#0B2924]" />
                        ) : c.type === 'status' ? (
                          <StatusBadge status={typeof val === 'boolean' ? (val ? 'active' : 'inactive') : val} />
                        ) : (
                          val ?? '—'
                        )}
                      </td>
                    );
                  })}
                  <td className="p-4 text-right whitespace-nowrap">
                    <button onClick={() => setEditing(structuredClone(item))} className="p-2 rounded-lg hover:bg-[#F5F2E9] text-[#123B32]"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(item)} className="p-2 rounded-lg hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-[28px] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl">{editing._id ? `Edit ${singularLabel}` : `Add ${singularLabel}`}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              {fields.map((f) => {
                const val = getFieldValue(editing, f.name);
                if (f.type === 'checkbox') {
                  return (
                    <label key={f.name} className="flex items-center gap-2.5 text-sm cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 accent-[#123B32]" checked={Boolean(val)} onChange={(e) => setEditing(setFieldValue(editing, f.name, e.target.checked))} />
                      <span>{f.label}</span>
                    </label>
                  );
                }
                if (f.type === 'image') {
                  const url = typeof val === 'object' ? val?.url : val;
                  return (
                    <div key={f.name} className="space-y-2">
                      <label className="admin-label">{f.label}</label>
                      <ImageUploader
                        folder={folder}
                        onUploaded={(file) => setEditing(setFieldValue(editing, f.name, { url: file.url, publicId: file.publicId, alt: '' }))}
                      />
                      {url && <img src={url} alt="" className="h-24 rounded-xl object-cover" />}
                    </div>
                  );
                }
                if (f.type === 'select') {
                  return (
                    <div key={f.name}>
                      <label className="admin-label">{f.label}</label>
                      <select className="admin-input" value={val ?? ''} onChange={(e) => setEditing(setFieldValue(editing, f.name, e.target.value))}>
                        {f.options.map((opt) => (
                          <option key={opt.value ?? opt} value={opt.value ?? opt}>{opt.label ?? opt}</option>
                        ))}
                      </select>
                    </div>
                  );
                }
                if (f.type === 'textarea') {
                  return (
                    <div key={f.name}>
                      <label className="admin-label">{f.label}</label>
                      <textarea rows={f.rows || 4} required={f.required} className="admin-input" value={val ?? ''} onChange={(e) => setEditing(setFieldValue(editing, f.name, e.target.value))} />
                    </div>
                  );
                }
                return (
                  <div key={f.name}>
                    <label className="admin-label">{f.label}</label>
                    <input
                      type={f.type || 'text'}
                      required={f.required}
                      placeholder={f.placeholder || ''}
                      className="admin-input"
                      value={val ?? ''}
                      onChange={(e) => setEditing(setFieldValue(editing, f.name, f.type === 'number' ? Number(e.target.value) : e.target.value))}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-black/10">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-dark !py-2 !px-4 !text-xs">Cancel</button>
              <button type="submit" className="btn-forest !py-2 !px-5 !text-xs"><Save className="w-3.5 h-3.5" /> Save</button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
