'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Edit, Eye, EyeOff, Loader2, Pin, PinOff, Save, Trash2, UploadCloud, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import Picture from '@/components/Picture';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';

// Same names as the filters on the website's Gallery page.
const CATEGORIES = [
  ['showroom', 'Showroom'],
  ['delivery', 'Deliveries'],
  ['customer_visits', 'Customers'],
  ['vehicle_displays', 'Models'],
  ['details', 'Up close'],
  ['on_the_road', 'On the road'],
  ['events', 'Events'],
  ['team', 'Team']
];
const LABEL = Object.fromEntries(CATEGORIES);
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIDE = 2400;

const pinnedFirst = (list) => [...list.filter((i) => i.isPinned), ...list.filter((i) => !i.isPinned)];
const plural = (n) => `${n} photo${n === 1 ? '' : 's'}`;

// Shrinks a large phone photo in the browser, so it uploads quickly on a mobile connection.
// The server optimises every photo anyway; if anything fails here the original is sent.
async function shrink(file) {
  if (file.type !== 'image/jpeg' || file.size < 1024 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.9));
    return blob && blob.size < file.size ? new File([blob], file.name, { type: 'image/jpeg' }) : file;
  } catch (_) {
    return file;
  }
}

function IconButton({ label, onClick, disabled, danger, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`p-2 rounded-lg transition disabled:opacity-25 disabled:cursor-not-allowed ${danger ? 'text-red-600 hover:bg-red-50' : 'text-[#123B32] hover:bg-[#F5F2E9]'}`}
    >
      {children}
    </button>
  );
}

export default function GalleryAdminPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [max, setMax] = useState(100);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(() => new Set());
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [category, setCategory] = useState('showroom');
  const [progress, setProgress] = useState(null); // { done, total }
  const [dropping, setDropping] = useState(false);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);
  const input = useRef(null);
  const lastPicked = useRef(null);

  // ---- saving the order: short pause after the last move, one request at a time ----
  const pending = useRef(null);
  const timer = useRef(null);
  const saving = useRef(Promise.resolve());

  const load = useCallback(async () => {
    try {
      const res = await adminApi.gallery.list();
      setItems(res.data || []);
      if (res.meta?.max) setMax(res.meta.max);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const flushOrder = useCallback(() => {
    clearTimeout(timer.current);
    const list = pending.current;
    pending.current = null;
    if (list) {
      saving.current = saving.current.then(() =>
        adminApi.gallery.reorder(list.map((i, order) => ({ id: i._id, order })), 'sortOrder').catch((err) => {
          toast?.error(`The new order was not saved: ${err.message}`);
          return load();
        })
      );
    }
    return saving.current;
  }, [load, toast]);
  useEffect(() => () => { flushOrder(); }, [flushOrder]); // leaving the page saves the last move

  const applyOrder = (list) => {
    const next = pinnedFirst(list);
    setItems(next);
    pending.current = next;
    clearTimeout(timer.current);
    timer.current = setTimeout(flushOrder, 600);
  };

  // ---- what is on screen ----
  const shown = useMemo(
    () => items.filter((i) => filter === 'all' || (filter === 'hidden' ? !i.isActive : filter === 'pinned' ? i.isPinned : i.category === filter)),
    [items, filter]
  );
  const tabs = [
    ['all', 'All', items.length],
    ['pinned', 'Pinned', items.filter((i) => i.isPinned).length],
    ...CATEGORIES.map(([k, l]) => [k, l, items.filter((i) => i.category === k).length]),
    ['hidden', 'Hidden', items.filter((i) => !i.isActive).length]
  ].filter(([k, , n]) => k === 'all' || n > 0);
  const room = Math.max(max - items.length, 0);
  const picked = items.filter((i) => selected.has(i._id));
  const allPicked = shown.length > 0 && shown.every((i) => selected.has(i._id));

  const changeFilter = (key) => { setFilter(key); setSelected(new Set()); lastPicked.current = null; };
  // the last photo of a filter may be deleted or moved away
  useEffect(() => { if (!loading && filter !== 'all' && !shown.length) changeFilter('all'); }, [loading, filter, shown.length]);

  // ---- ordering ----
  const move = (id, targetId) => {
    if (!targetId || id === targetId) return;
    const from = items.findIndex((i) => i._id === id);
    const to = items.findIndex((i) => i._id === targetId);
    if (from < 0 || to < 0) return;
    if (!!items[from].isPinned !== !!items[to].isPinned) {
      toast?.error('Pinned photos always stay in front. Pin or unpin the photo to move it there.');
      return;
    }
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    applyOrder(next);
  };
  // neighbour in the current view, within the same (pinned / unpinned) group
  const neighbour = (index, step) => {
    const other = shown[index + step];
    return other && !!other.isPinned === !!shown[index].isPinned ? other._id : null;
  };

  // ---- selecting ----
  const toggle = (index, shift) => {
    const id = shown[index]._id;
    const next = new Set(selected);
    const last = shown.findIndex((i) => i._id === lastPicked.current);
    if (shift && last >= 0) {
      const [a, b] = last < index ? [last, index] : [index, last];
      shown.slice(a, b + 1).forEach((i) => next.add(i._id));
    } else if (next.has(id)) next.delete(id);
    else next.add(id);
    lastPicked.current = id;
    setSelected(next);
  };

  // ---- changes to one or several photos ----
  const run = async (work, message) => {
    setBusy(true);
    try {
      await flushOrder();
      await work();
      toast?.success(message);
      return true;
    } catch (err) {
      toast?.error(err.message);
      return false;
    } finally {
      await load();
      setBusy(false);
    }
  };
  const change = (list, changes, message) => run(() => adminApi.gallery.bulkUpdate(list.map((i) => i._id), changes), message);
  const destroy = async (list) => {
    if (!confirm(`Delete ${plural(list.length)} from the gallery? This cannot be undone.`)) return;
    if (await run(() => adminApi.gallery.bulkRemove(list.map((i) => i._id)), `${plural(list.length)} deleted`)) setSelected(new Set());
  };
  const saveEdit = async (e) => {
    e.preventDefault();
    const { _id, title, caption, category: cat, isActive, image } = editing;
    const ok = await run(
      () => adminApi.gallery.update(_id, { title: title.trim(), caption, category: cat, isActive, 'image.alt': image.alt }),
      'Photo updated'
    );
    if (ok) setEditing(null);
  };

  // ---- uploading, one photo at a time ----
  const upload = async (fileList) => {
    let files = [...(fileList || [])];
    if (input.current) input.current.value = '';
    if (!files.length || progress) return;
    const unsupported = files.filter((f) => !TYPES.includes(f.type));
    files = files.filter((f) => TYPES.includes(f.type));
    if (unsupported.length) toast?.error(`Skipped ${unsupported.map((f) => f.name).join(', ')}: only JPG, PNG and WebP photos can be added.`);
    if (!files.length) return;
    if (!room) return toast?.error(`The gallery is full (${max} photos). Delete some photos first.`);
    if (files.length > room) {
      if (!confirm(`You chose ${plural(files.length)}, but there is room for only ${room} more (the limit is ${max}). Upload the first ${room}?`)) return;
      files = files.slice(0, room);
    }

    setProgress({ done: 0, total: files.length });
    await flushOrder();
    const failed = [];
    let added = 0;
    // each new photo goes to the front, so the last is sent first to keep the chosen order
    for (const file of files.reverse()) {
      try {
        await adminApi.gallery.upload(await shrink(file), { category });
        added += 1;
      } catch (err) {
        failed.push(`${file.name}: ${err.message}`);
        if ([401, 403, 409].includes(err.status)) break; // signed out or full: the rest would fail too
      }
      setProgress((p) => ({ ...p, done: p.done + 1 }));
    }
    await load();
    setProgress(null);
    if (added) toast?.success(`${plural(added)} added`);
    if (failed.length) toast?.error(`${plural(files.length - added)} not added. ${failed[0]}`);
  };
  useEffect(() => {
    if (!progress) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [progress]);

  const locked = busy || !!progress;
  const canUpload = !locked && !loading && !loadError && room > 0;

  return (
    <AdminShell title="Gallery Photos" subtitle="Add, order, pin and delete the photos on the Gallery page">
      <div className="space-y-5">
        {/* how full the gallery is, and upload */}
        <div className="rounded-2xl bg-white border border-[#0B2924]/10 shadow-sm p-4 sm:p-5 grid gap-5 lg:grid-cols-[260px_1fr]">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-[#0B2924]">{items.length} of {max} photos</p>
              <div role="progressbar" aria-label="Gallery space used" aria-valuenow={items.length} aria-valuemin={0} aria-valuemax={max} className="mt-2 h-2 rounded-full bg-[#0B2924]/10 overflow-hidden">
                <div className={`h-full rounded-full ${room === 0 ? 'bg-red-600' : room <= 10 ? 'bg-amber-500' : 'bg-[#123B32]'}`} style={{ width: `${Math.min((items.length / max) * 100, 100)}%` }} />
              </div>
              <p className={`mt-2 text-xs ${room ? 'text-[#5C6661]' : 'text-red-700 font-semibold'}`}>
                {room ? `Room for ${room} more.` : 'The gallery is full. Delete some photos to add new ones.'}
              </p>
            </div>
            <div>
              <label htmlFor="gal-category" className="admin-label">New photos show</label>
              <select id="gal-category" className="admin-input" value={category} disabled={!!progress} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={!canUpload}
            onClick={() => input.current?.click()}
            onDragOver={(e) => { if (!dragId) { e.preventDefault(); setDropping(true); } }}
            onDragLeave={() => setDropping(false)}
            onDrop={(e) => { e.preventDefault(); setDropping(false); if (canUpload && !dragId) upload(e.dataTransfer.files); }}
            className={`min-h-[150px] rounded-2xl border-2 border-dashed px-4 py-6 flex flex-col items-center justify-center gap-1.5 text-center transition disabled:cursor-not-allowed ${dropping ? 'border-[#123B32] bg-[#123B32]/8' : 'border-[#0B2924]/20 bg-[#FAF9F5] enabled:hover:border-[#123B32]/50'} ${room === 0 && !loading ? 'opacity-50' : ''}`}
          >
            {progress ? <Loader2 className="w-7 h-7 text-[#123B32] animate-spin" /> : <UploadCloud className="w-7 h-7 text-[#123B32]" />}
            <span className="text-sm font-semibold text-[#0B2924]" aria-live="polite">
              {progress ? `Uploading ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…` : 'Drop photos here, or click to choose'}
            </span>
            <span className="text-xs text-[#5C6661]">{progress ? 'Please keep this page open.' : 'Select as many as you like. JPG, PNG or WebP, up to 25 MB each.'}</span>
          </button>
          <input ref={input} type="file" accept={TYPES.join(',')} multiple className="hidden" onChange={(e) => upload(e.target.files)} />
        </div>

        {/* filters */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter photos">
          {tabs.map(([k, l, n]) => (
            <button
              key={k}
              role="tab"
              aria-selected={filter === k}
              onClick={() => changeFilter(k)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${filter === k ? 'bg-[#0B2924] text-[#C7F000] border-[#0B2924]' : 'bg-white text-[#0B2924] border-[#0B2924]/15 hover:border-[#0B2924]/40'}`}
            >
              {l} <span className={filter === k ? 'text-[#C7F000]/70' : 'text-[#5C6661]'}>{n}</span>
            </button>
          ))}
        </div>

        {/* selection */}
        <div className="sticky top-[76px] z-10 rounded-2xl bg-white/95 backdrop-blur border border-[#0B2924]/10 shadow-sm px-4 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 min-h-[52px]">
          <label className="flex items-center gap-2.5 text-sm font-semibold text-[#0B2924] cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[#123B32]"
              checked={allPicked}
              disabled={!shown.length}
              onChange={() => setSelected(allPicked ? new Set() : new Set(shown.map((i) => i._id)))}
            />
            {picked.length ? `${picked.length} selected` : 'Select all'}
          </label>
          {picked.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              {[
                ['Pin', Pin, () => change(picked, { isPinned: true }, `${plural(picked.length)} pinned`)],
                ['Unpin', PinOff, () => change(picked, { isPinned: false }, `${plural(picked.length)} unpinned`)],
                ['Show', Eye, () => change(picked, { isActive: true }, `${plural(picked.length)} shown on the website`)],
                ['Hide', EyeOff, () => change(picked, { isActive: false }, `${plural(picked.length)} hidden from the website`)]
              ].map(([label, Icon, act]) => (
                <button key={label} disabled={locked} onClick={act} className="inline-flex items-center gap-1.5 rounded-full border border-[#0B2924]/15 px-3 py-1.5 text-xs font-semibold hover:bg-[#F5F2E9] disabled:opacity-50">
                  <Icon className="w-3.5 h-3.5" /> {label}
                </button>
              ))}
              <button disabled={locked} onClick={() => destroy(picked)} className="inline-flex items-center gap-1.5 rounded-full bg-red-600 text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-red-700 disabled:opacity-50">
                <Trash2 className="w-3.5 h-3.5" /> Delete {picked.length}
              </button>
              <IconButton label="Clear selection" onClick={() => setSelected(new Set())}><X className="w-4 h-4" /></IconButton>
            </div>
          ) : (
            <p className="text-xs text-[#5C6661] ml-auto">Drag photos, or use the arrows, to change their order. Pinned photos always come first.</p>
          )}
        </div>

        {/* photos */}
        {loading ? (
          <p className="py-16 text-center text-sm text-[#5C6661]">Loading photos…</p>
        ) : loadError ? (
          <p className="py-16 text-center text-sm text-red-700">
            The photos could not be loaded: {loadError}{' '}
            <button className="underline font-semibold" onClick={() => { setLoading(true); load(); }}>Try again</button>
          </p>
        ) : !shown.length ? (
          <p className="py-16 text-center text-sm text-[#5C6661]">No photos yet. Add the first ones above.</p>
        ) : (
          <ul className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
            {shown.map((item, i) => {
              const on = selected.has(item._id);
              return (
                <li
                  key={item._id}
                  draggable={!locked}
                  onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', item._id); setDragId(item._id); }}
                  onDragEnd={() => { setDragId(null); setOverId(null); }}
                  onDragOver={(e) => { if (dragId) { e.preventDefault(); if (overId !== item._id) setOverId(item._id); } }}
                  onDrop={(e) => { if (dragId) { e.preventDefault(); move(dragId, item._id); setDragId(null); setOverId(null); } }}
                  className={`group relative rounded-2xl bg-white border overflow-hidden shadow-sm transition ${on ? 'border-[#123B32] ring-2 ring-[#123B32]' : 'border-[#0B2924]/10'} ${dragId === item._id ? 'opacity-40' : ''} ${overId === item._id && dragId !== item._id ? 'outline-2 outline-offset-2 outline-[#F5A900]' : ''} ${locked ? '' : 'cursor-grab active:cursor-grabbing'}`}
                >
                  <div className="relative aspect-[4/3] bg-[#E9E4D8]">
                    <Picture
                      src={item.image?.url}
                      alt={item.image?.alt || item.title}
                      width={item.image?.width || undefined}
                      height={item.image?.height || undefined}
                      loading="lazy"
                      draggable={false}
                      sizes="(min-width: 1280px) 220px, (min-width: 640px) 30vw, 46vw"
                      className={`absolute inset-0 w-full h-full ${item.image?.url?.startsWith('/assets/products/') ? 'object-contain p-2' : 'object-cover'} ${item.isActive ? '' : 'opacity-40 grayscale'}`}
                    />
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      aria-label={`Select ${item.title}`}
                      onClick={(e) => toggle(i, e.shiftKey)}
                      className="absolute left-0 top-0 p-2.5"
                    >
                      <span className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shadow ${on ? 'bg-[#123B32] border-[#123B32] text-white' : 'bg-white/90 border-[#0B2924]/30 text-transparent'}`}><Check className="w-4 h-4" /></span>
                    </button>
                    <button
                      type="button"
                      disabled={locked}
                      aria-pressed={!!item.isPinned}
                      aria-label={item.isPinned ? `Unpin ${item.title}` : `Pin ${item.title} to the front`}
                      title={item.isPinned ? 'Unpin' : 'Pin to the front'}
                      onClick={() => change([item], { isPinned: !item.isPinned }, item.isPinned ? 'Photo unpinned' : 'Photo pinned to the front')}
                      className={`absolute right-2 top-2 w-8 h-8 rounded-full flex items-center justify-center shadow transition ${item.isPinned ? 'bg-[#F5A900] text-[#101719]' : 'bg-white/90 text-[#0B2924]/60 hover:text-[#0B2924]'}`}
                    >
                      <Pin className="w-4 h-4" fill={item.isPinned ? 'currentColor' : 'none'} />
                    </button>
                    {!item.isActive && <span className="absolute left-2 bottom-2 rounded-full bg-[#0B2924] text-white text-[10px] font-semibold px-2 py-0.5">Hidden</span>}
                  </div>
                  <div className="px-3 pt-2.5">
                    <p className="text-xs font-semibold truncate" title={item.title}>{item.title}</p>
                    <p className="text-[11px] text-[#5C6661] truncate">{LABEL[item.category] || item.category}{item.caption ? ` · ${item.caption}` : ''}</p>
                  </div>
                  <div className="px-1 pb-1 flex items-center">
                    <IconButton label="Move earlier" disabled={locked || !neighbour(i, -1)} onClick={() => move(item._id, neighbour(i, -1))}><ArrowLeft className="w-4 h-4" /></IconButton>
                    <IconButton label="Move later" disabled={locked || !neighbour(i, 1)} onClick={() => move(item._id, neighbour(i, 1))}><ArrowRight className="w-4 h-4" /></IconButton>
                    <span className="ml-auto" />
                    <IconButton label={`Edit ${item.title}`} disabled={locked} onClick={() => setEditing(structuredClone(item))}><Edit className="w-4 h-4" /></IconButton>
                    <IconButton label={`Delete ${item.title}`} danger disabled={locked} onClick={() => destroy([item])}><Trash2 className="w-4 h-4" /></IconButton>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onMouseDown={(e) => e.target === e.currentTarget && setEditing(null)}>
          <form onSubmit={saveEdit} role="dialog" aria-modal="true" aria-label="Edit photo" className="bg-white rounded-[28px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl">Edit photo</h2>
              <button type="button" aria-label="Close" onClick={() => setEditing(null)}><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label htmlFor="gal-title" className="admin-label">Title</label>
              <input id="gal-title" required maxLength={120} className="admin-input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <label htmlFor="gal-caption" className="admin-label">Caption (optional)</label>
              <input id="gal-caption" maxLength={200} className="admin-input" value={editing.caption || ''} onChange={(e) => setEditing({ ...editing, caption: e.target.value })} />
            </div>
            <div>
              <label htmlFor="gal-alt" className="admin-label">Description for Google and screen readers</label>
              <input id="gal-alt" maxLength={200} className="admin-input" value={editing.image?.alt || ''} onChange={(e) => setEditing({ ...editing, image: { ...editing.image, alt: e.target.value } })} />
            </div>
            <div>
              <label htmlFor="gal-cat" className="admin-label">Category</label>
              <select id="gal-cat" className="admin-input" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {CATEGORIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input type="checkbox" className="w-4 h-4 accent-[#123B32]" checked={!!editing.isActive} onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })} /> Show on the website
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-black/10">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-dark !py-2 !px-4 !text-xs">Cancel</button>
              <button type="submit" disabled={busy} className="btn-forest !py-2 !px-5 !text-xs disabled:opacity-60"><Save className="w-3.5 h-3.5" /> Save</button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
