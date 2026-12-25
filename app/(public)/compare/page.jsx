'use client';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowUpRight, Check, ChevronDown, Info, Plus, RotateCcw, Scale, Search, Trophy, X } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import { useCompare } from '@/context/CompareContext';
import { formatINR } from '@/utils/format';
import { mainImage } from '@/utils/product';
import ProductStage from '@/components/ProductStage';
import { cleanName, isVerifiedSpec } from '@/sections/home/homeUtils';
import PageHero from '@/components/PageHero';
import Picture from '@/components/Picture';

const MAX = 3;
const ASK = 'Ask showroom';

const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
const priceOf = (p) => num(p.pricing?.startingPrice) || num(p.pricing?.offerPrice) || num(p.pricing?.regularPrice);
const text = (v) => (isVerifiedSpec(v) ? String(v) : null);

/**
 * Spec rows, grouped. `value` returns a display string or null (= not confirmed).
 * `score` (optional) returns a number used to mark the best value; `better` says which way wins.
 */
const builds = (p) => p.configurations || [];
const chem = (p) => [...new Set(builds(p).map((c) => c.batteryType))].join(' / ') || text(p.keySpecs?.batteryType);
const GROUPS = [
  {
    title: 'Price',
    rows: [
      { key: 'price', label: 'Ex-showroom from', value: (p) => (priceOf(p) ? formatINR(priceOf(p)) : null), score: priceOf, better: 'low' },
      {
        key: 'builds',
        label: 'Builds & prices',
        value: (p) => {
          const priced = builds(p).filter((c) => num(c.exShowroomPrice));
          return priced.length ? priced.map((c) => `${c.name}: ${formatINR(c.exShowroomPrice)}`).join('\n') : null;
        }
      },
      { key: 'onroad', label: 'On-road (indicative)', value: (p) => (num(p.pricing?.onRoadPrice) ? formatINR(p.pricing.onRoadPrice) : null) }
    ]
  },
  {
    title: 'Performance',
    rows: [
      { key: 'range', label: 'Claimed range', value: (p) => text(p.keySpecs?.rangeLabel) || (num(p.keySpecs?.rangeKm) ? `${p.keySpecs.rangeKm} km` : null), score: (p) => num(p.keySpecs?.rangeKm), better: 'high', bar: true },
      { key: 'speed', label: 'Top speed', value: (p) => (num(p.keySpecs?.maxSpeed) ? `${p.keySpecs.maxSpeed} km/h` : null), score: (p) => num(p.keySpecs?.maxSpeed), better: 'high', bar: true },
      { key: 'motor', label: 'Motor', value: (p) => text(p.keySpecs?.motorType) },
      { key: 'power', label: 'Motor power', value: (p) => text(p.keySpecs?.motorPower) },
      { key: 'volt', label: 'System voltage', value: (p) => text(p.keySpecs?.operatingVoltage) }
    ]
  },
  {
    title: 'Battery & charging',
    rows: [
      { key: 'btype', label: 'Battery type', value: chem },
      { key: 'bcap', label: 'Battery capacity', value: (p) => text(p.keySpecs?.batteryCapacity) },
      { key: 'charge', label: 'Charging time', value: (p) => text(p.keySpecs?.chargingTime) }
    ]
  },
  {
    title: 'Build & ownership',
    rows: [
      { key: 'brakes', label: 'Brakes', value: (p) => text(p.keySpecs?.brakeType) },
      { key: 'tyres', label: 'Wheels & tyres', value: (p) => text(p.keySpecs?.tyreType) },
      { key: 'load', label: 'Load capacity', value: (p) => text(p.keySpecs?.loadCapacity) },
      { key: 'weight', label: 'Kerb weight', value: (p) => text(p.keySpecs?.weight) },
      { key: 'reverse', label: 'Reverse gear', value: (p) => (p.specifications || []).find((x) => x.label === 'Reverse gear')?.value || null },
      { key: 'licence', label: 'Licence / registration', value: (p) => (/not required/i.test(p.keySpecs?.licenceRequired || '') ? 'Not required' : text(p.keySpecs?.licenceRequired)) },
      { key: 'warranty', label: 'Warranty', value: (p) => text(p.keySpecs?.warranty) }
    ]
  }
];

/* ---------- vehicle picker (popover listbox) ---------- */
function Picker({ vehicles, exclude, onPick, onClose }) {
  const [q, setQ] = useState('');
  const ref = useRef(null);
  const inputRef = useRef(null);
  useEffect(() => {
    inputRef.current?.focus();
    const away = (e) => ref.current && !ref.current.contains(e.target) && onClose();
    const esc = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [onClose]);
  const list = vehicles.filter((v) => !exclude.includes(v.slug) && cleanName(v.name).toLowerCase().includes(q.toLowerCase()));
  return (
    <div ref={ref} className="absolute z-40 left-0 right-0 top-full mt-2 rounded-[20px] bg-white border border-[#101719]/10 shadow-[0_24px_60px_-20px_rgba(16,23,25,0.45)] overflow-hidden">
      <label className="flex items-center gap-2 px-4 py-3 border-b border-[#101719]/10">
        <Search className="w-4 h-4 text-[#5C6661]" aria-hidden="true" />
        <span className="sr-only">Search vehicles</span>
        <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search vehicles…" className="w-full bg-transparent text-sm outline-none placeholder:text-[#8E989B]" />
      </label>
      <ul className="max-h-72 overflow-y-auto p-2" role="listbox" aria-label="Vehicles">
        {list.length === 0 && <li className="px-3 py-6 text-center text-sm text-[#5C6661]">No more vehicles to add.</li>}
        {list.map((v) => (
          <li key={v._id}>
            <button
              type="button"
              role="option"
              aria-selected="false"
              onClick={() => onPick(v.slug)}
              className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-[#F4F1E9] focus-visible:bg-[#F4F1E9] transition"
            >
              <span className="w-16 h-12 rounded-lg overflow-hidden bg-[#101719] shrink-0">
                <Picture sizes="96px" src={mainImage(v)} alt="" className="w-full h-full object-contain p-1" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#101719] truncate">{cleanName(v.name)}</span>
                <span className="block text-xs text-[#5C6661]">
                  {v.category?.name || 'Electric vehicle'}
                  {priceOf(v) ? ` · from ${formatINR(priceOf(v))}` : ''}
                </span>
              </span>
              <Plus className="ml-auto w-4 h-4 text-[#087B45] shrink-0" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- a column header slot ---------- */
function Slot({ product, index, vehicles, selected, onAdd, onRemove }) {
  const [open, setOpen] = useState(false);
  if (!product) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="group w-full aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[260px] rounded-[22px] border-2 border-dashed border-[#101719]/15 bg-white/50 hover:border-[#087B45] hover:bg-white flex flex-col items-center justify-center gap-3 text-[#5C6661] hover:text-[#101719] transition"
        >
          <span className="w-12 h-12 rounded-full bg-[#101719] text-[#F5A900] flex items-center justify-center group-hover:scale-110 transition">
            <Plus className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold">Add vehicle {index + 1}</span>
          <ChevronDown className={`w-4 h-4 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        {open && (
          <Picker
            vehicles={vehicles}
            exclude={selected}
            onClose={() => setOpen(false)}
            onPick={(slug) => {
              setOpen(false);
              onAdd(slug);
            }}
          />
        )}
      </div>
    );
  }
  return (
    <article className="relative rounded-[22px] bg-white border border-[#101719]/10 overflow-hidden h-full flex flex-col">
      <button
        type="button"
        onClick={() => onRemove(product.slug)}
        aria-label={`Remove ${cleanName(product.name)} from comparison`}
        className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-[#101719]/80 text-white backdrop-blur flex items-center justify-center hover:bg-[#D71920] transition"
      >
        <X className="w-4 h-4" />
      </button>
      <Link href={`/electric-vehicles/${product.slug}`} className="block">
        <ProductStage src={mainImage(product)} alt={`Tunwal ${cleanName(product.name)}`} tone="light" className="aspect-[4/3]" sizes="(min-width: 1024px) 22vw, 46vw" />
      </Link>
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <p className="eyebrow text-[#087B45] mb-1.5">{product.category?.name || 'Electric vehicle'}</p>
        <h2 className="font-semibold text-[1.05rem] leading-snug text-[#101719]">
          <Link href={`/electric-vehicles/${product.slug}`} className="hover:underline">{cleanName(product.name)}</Link>
        </h2>
        <p className="mt-auto pt-3 text-lg font-bold text-[#101719]">{priceOf(product) ? formatINR(priceOf(product)) : 'Price on request'}</p>
      </div>
    </article>
  );
}

function CompareInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const compare = useCompare() || {};
  const [vehicles, setVehicles] = useState([]);
  const [selected, setSelected] = useState(null); // null until initialised
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [diffOnly, setDiffOnly] = useState(false);

  useEffect(() => {
    publicApi.getProducts({ productType: 'vehicle', limit: 50 }).then((r) => setVehicles(r.data || [])).catch(() => {});
  }, []);

  // Initialise once: URL wins, otherwise the saved compare list.
  useEffect(() => {
    if (selected !== null || !compare.ready) return;
    const fromQuery = (searchParams.get('slugs') || '').split(',').filter(Boolean);
    setSelected((fromQuery.length ? fromQuery : compare.slugs || []).slice(0, MAX));
  }, [compare.ready, compare.slugs, searchParams, selected]);

  // Keep URL + floating tray in sync with the selection.
  useEffect(() => {
    if (selected === null) return;
    const qs = selected.length ? `?slugs=${selected.join(',')}` : '';
    router.replace(`${pathname}${qs}`, { scroll: false });
    compare.setCompare?.(selected);
    if (!selected.length) {
      setProducts([]);
      return;
    }
    let live = true;
    setLoading(true);
    publicApi
      .compareProducts(selected)
      .then((r) => {
        if (!live) return;
        const bySlug = Object.fromEntries((r.data || []).map((p) => [p.slug, p]));
        setProducts(selected.map((s) => bySlug[s]).filter(Boolean));
      })
      .catch(() => live && setProducts([]))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const add = (slug) => setSelected((s) => (s.includes(slug) || s.length >= MAX ? s : [...s, slug]));
  const remove = (slug) => setSelected((s) => s.filter((x) => x !== slug));

  const columns = useMemo(() => Array.from({ length: MAX }, (_, i) => products[i] || null), [products]);
  const filled = products.length;

  const groups = useMemo(
    () =>
      GROUPS.map((g) => ({
        ...g,
        rows: g.rows
          .map((row) => {
            const vals = products.map((p) => row.value(p));
            const scores = row.score ? products.map((p) => row.score(p)) : [];
            const known = scores.filter((x) => x !== null);
            let best = null;
            if (known.length >= 2 && new Set(known).size > 1) best = row.better === 'low' ? Math.min(...known) : Math.max(...known);
            const max = known.length ? Math.max(...known) : 0;
            const differs = new Set(vals.map((v) => v ?? '')).size > 1;
            return { ...row, vals, scores, best, max, differs, empty: vals.every((v) => v === null) };
          })
          .filter((r) => !r.empty)
          .filter((r) => !diffOnly || r.differs)
      })).filter((g) => g.rows.length),
    [products, diffOnly]
  );

  const unconfirmed = products.some((p) => p.isDemoData) || groups.some((g) => g.rows.some((r) => r.vals.some((v) => v === null)));
  const cols = 'grid-cols-[minmax(108px,0.8fr)_repeat(3,minmax(150px,1fr))]';

  return (
    <div className="bg-[#F4F1E9] text-[#101719] min-h-screen">
      <PageHero
        eyebrow="Side by side"
        title="Compare electric vehicles"
        subtitle="Pick up to three models to see range, speed, battery and ownership details next to each other."
        crumbs={[{ label: 'Vehicles', href: '/electric-vehicles' }, { label: 'Compare' }]}
      />

      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-6 pb-24">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <p className="flex items-center gap-2 text-sm text-[#5C6661]">
            <Scale className="w-4 h-4 text-[#087B45]" aria-hidden="true" />
            <b className="text-[#101719]">{filled}</b> of {MAX} selected
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={diffOnly}
              onClick={() => setDiffOnly((d) => !d)}
              disabled={filled < 2}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-[#101719]/10 text-sm font-semibold disabled:opacity-40 transition"
            >
              <span className={`relative w-8 h-[18px] rounded-full transition ${diffOnly ? 'bg-[#087B45]' : 'bg-[#101719]/20'}`}>
                <span className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all ${diffOnly ? 'left-[16px]' : 'left-0.5'}`} />
              </span>
              Only differences
            </button>
            {filled > 0 && (
              <button type="button" onClick={() => setSelected([])} className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#5C6661] hover:text-[#D71920] transition">
                <RotateCcw className="w-4 h-4" aria-hidden="true" /> Clear all
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0 pb-2">
          <div className="min-w-[620px]">
            {/* Slots */}
            <div className={`grid ${cols} gap-3 sm:gap-4 items-stretch px-5 sm:px-6`}>
              <div className="hidden sm:flex flex-col justify-end pb-2 pr-2">
                <p className="font-serif-display text-xl leading-tight">Your shortlist</p>
                <p className="mt-2 text-xs text-[#5C6661] leading-relaxed">Best values are marked when at least two models list them.</p>
              </div>
              <div className="sm:hidden" />
              {columns.map((p, i) => (
                <Slot key={p?.slug || `empty-${i}`} product={p} index={i} vehicles={vehicles} selected={selected || []} onAdd={add} onRemove={remove} />
              ))}
            </div>

            {/* Spec table */}
            {filled === 0 ? (
              <div className="mt-8 rounded-[24px] bg-white border border-[#101719]/10 p-10 text-center">
                <p className="font-serif-display text-2xl mb-2">Start by adding a vehicle</p>
                <p className="text-sm text-[#5C6661] mb-6">Use the slots above, or tap <b>Compare</b> on any vehicle card.</p>
                <Link href="/electric-vehicles" className="btn-forest">Browse vehicles <ArrowUpRight className="w-4 h-4" /></Link>
              </div>
            ) : (
              <div className={`mt-8 space-y-6 transition-opacity ${loading ? 'opacity-50' : ''}`} aria-busy={loading}>
                {filled === 1 && (
                  <p className="flex items-center gap-2 rounded-2xl bg-[#F5A900]/15 text-[#5E4300] px-4 py-3 text-sm">
                    <Info className="w-4 h-4 shrink-0" aria-hidden="true" /> Add one more vehicle to see the differences.
                  </p>
                )}
                {groups.map((g) => (
                  <section key={g.title} className="rounded-[24px] bg-white border border-[#101719]/10 overflow-clip">
                    <h3 className="px-5 sm:px-6 py-3.5 bg-[#101719] text-white text-xs font-label uppercase tracking-[0.2em]">{g.title}</h3>
                    <dl>
                      {g.rows.map((r) => (
                        <div key={r.key} className={`grid ${cols} gap-3 sm:gap-4 px-5 sm:px-6 py-4 border-t border-[#101719]/[0.07] first:border-t-0 items-center hover:bg-[#F4F1E9]/60 transition`}>
                          <dt className="sticky left-0 z-10 -ml-5 pl-5 -my-4 py-4 sm:static sm:ml-0 sm:pl-0 sm:my-0 sm:py-0 self-stretch flex items-center bg-white text-sm font-semibold text-[#49544F] shadow-[8px_0_12px_-10px_rgba(16,23,25,0.25)] sm:shadow-none">{r.label}</dt>
                          {columns.map((p, i) => {
                            if (!p) return <dd key={i} className="text-sm text-[#101719]/20">—</dd>;
                            const v = r.vals[i];
                            const isBest = r.best !== null && r.scores[i] === r.best;
                            return (
                              <dd key={i} className="min-w-0">
                                {v === null ? (
                                  <span className="text-sm text-[#8E989B]">{ASK}</span>
                                ) : (
                                  <span className={`inline-flex items-center gap-1.5 text-sm font-semibold whitespace-pre-line ${isBest ? 'text-[#087B45]' : 'text-[#101719]'}`}>
                                    {v}
                                    {isBest && (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-label uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#087B45]/10">
                                        <Trophy className="w-3 h-3" aria-hidden="true" /> {r.better === 'low' ? 'Lowest' : 'Highest'}
                                      </span>
                                    )}
                                  </span>
                                )}
                                {r.bar && r.scores[i] && r.max > 0 && (
                                  <span className="mt-2 block h-1.5 rounded-full bg-[#101719]/[0.06] overflow-hidden" aria-hidden="true">
                                    <span className={`block h-full rounded-full ${isBest ? 'bg-[#087B45]' : 'bg-[#F5A900]'}`} style={{ width: `${(r.scores[i] / r.max) * 100}%` }} />
                                  </span>
                                )}
                              </dd>
                            );
                          })}
                        </div>
                      ))}
                    </dl>
                  </section>
                ))}
                {diffOnly && groups.length === 0 && (
                  <p className="rounded-2xl bg-white border border-[#101719]/10 p-6 text-center text-sm text-[#5C6661]">These models list the same values for every confirmed spec.</p>
                )}

                {/* Actions */}
                <div className={`grid ${cols} gap-3 sm:gap-4 px-5 sm:px-6`}>
                  <div />
                  {columns.map((p, i) =>
                    p ? (
                      <div key={i} className="flex flex-col gap-2">
                        <Link href={`/book-test-ride?vehicle=${p.slug}`} className="btn-lime justify-center !text-sm">
                          Book test ride <ArrowUpRight className="w-4 h-4" />
                        </Link>
                        <Link href={`/electric-vehicles/${p.slug}`} className="btn-outline-dark justify-center !text-sm">View details</Link>
                      </div>
                    ) : (
                      <div key={i} />
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {filled > 0 && unconfirmed && (
          <p className="mt-8 flex gap-2 text-xs text-[#5C6661] leading-relaxed max-w-3xl">
            <Check className="w-4 h-4 shrink-0 text-[#087B45]" aria-hidden="true" />
            Figures are as listed by the showroom. “{ASK}” means the value hasn’t been confirmed yet — our advisors will give you the official figure. For prices and offers, ask the showroom.
          </p>
        )}
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F1E9]" />}>
      <CompareInner />
    </Suspense>
  );
}
