'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpRight, Scale, X } from 'lucide-react';
import ProductCard from './ProductCard';
import EnquiryModal from './EnquiryModal';
import PageHero from '@/components/PageHero';
import EmptyState from './EmptyState';
import { priceFrom } from '@/utils/product';

const BATTERY = [
  { value: '', label: 'Any battery' },
  { value: 'lead', label: 'Lead-acid' },
  { value: 'lithium', label: 'Lithium-ion' }
];
const PRICE = [
  { value: '', label: 'Any price' },
  { value: '0-60000', label: 'Under ₹60,000' },
  { value: '60000-80000', label: '₹60,000 – ₹80,000' },
  { value: '80000-120000', label: '₹80,000 – ₹1.2 lakh' },
  { value: '120000-', label: 'Above ₹1.2 lakh' }
];
const SORT = [
  { value: 'featured', label: 'Recommended' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'range_desc', label: 'Longest range' }
];

/** Builds offered by a product: from its configurations, else its headline battery type. */
const chemistries = (p) => {
  const list = (p.configurations || []).map((c) => c.batteryType);
  return (list.length ? list : [p.keySpecs?.batteryType || '']).join(' ').toLowerCase();
};

function Pill({ active, children, onClick, count }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[13px] font-label font-bold border transition ${
        active ? 'bg-[#101719] text-white border-[#101719]' : 'bg-white text-[#101719]/75 border-[#101719]/10 hover:border-[#101719]/30 hover:text-[#101719]'
      }`}
    >
      {children}
      {count !== undefined && <span className={`text-[11px] ${active ? 'text-[#F5A900]' : 'text-[#101719]/40'}`}>{count}</span>}
    </button>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none rounded-full border pl-4 pr-9 py-2.5 text-[13px] font-medium outline-none cursor-pointer transition focus:border-[#087B45] ${
          value && value !== 'featured' ? 'bg-[#101719] text-white border-[#101719]' : 'bg-white text-[#101719] border-[#101719]/10 hover:border-[#101719]/30'
        }`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="text-[#101719] bg-white">{o.label}</option>
        ))}
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] opacity-60">▼</span>
    </label>
  );
}

export default function VehicleCatalogClient({
  initialProducts = [],
  categories = [],
  initialCategory = '',
  eyebrow = 'Tunwal E-Motors range',
  heading = 'Electric vehicles',
  subtitle = 'The full Tunwal range we sell, service and support — compare models, check specifications and book a test ride.'
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const vehicles = useMemo(() => initialProducts.filter((p) => p.productType === 'vehicle'), [initialProducts]);

  const [category, setCategory] = useState(params.get('category') || initialCategory);
  const [battery, setBattery] = useState(params.get('battery') || '');
  const [price, setPrice] = useState(params.get('price') || '');
  const [sort, setSort] = useState(params.get('sort') || 'featured');
  const [enquire, setEnquire] = useState(null);
  // Only offer filters the data can answer (no price filter while prices are hidden)
  const anyPrice = useMemo(() => vehicles.some((p) => priceFrom(p)), [vehicles]);
  const batteryOptions = useMemo(() => BATTERY.filter((o) => !o.value || vehicles.some((p) => chemistries(p).includes(o.value))), [vehicles]);
  const sortOptions = anyPrice ? SORT : SORT.filter((o) => !o.value.startsWith('price'));

  // keep filters in the URL so a filtered view can be shared or bookmarked
  useEffect(() => {
    const q = new URLSearchParams();
    if (category && category !== initialCategory) q.set('category', category);
    if (battery) q.set('battery', battery);
    if (price) q.set('price', price);
    if (sort !== 'featured') q.set('sort', sort);
    const next = q.toString();
    if (next !== params.toString()) router.replace(`${pathname}${next ? `?${next}` : ''}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, battery, price, sort]);

  const cats = useMemo(
    () => categories.filter((c) => vehicles.some((p) => p.category?.slug === c.slug)),
    [categories, vehicles]
  );

  const results = useMemo(() => {
    const [lo, hi] = price ? price.split('-').map((n) => (n === '' ? null : Number(n))) : [null, null];
    const list = vehicles.filter((p) => {
      if (category && p.category?.slug !== category) return false;
      if (battery && !chemistries(p).includes(battery)) return false;
      const v = priceFrom(p);
      if (lo !== null && (!v || v < lo)) return false;
      if (hi !== null && (!v || v >= hi)) return false;
      return true;
    });
    const by = {
      featured: (a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99),
      price_asc: (a, b) => (priceFrom(a) ?? Infinity) - (priceFrom(b) ?? Infinity),
      price_desc: (a, b) => (priceFrom(b) ?? 0) - (priceFrom(a) ?? 0),
      range_desc: (a, b) => (b.keySpecs?.rangeKm ?? 0) - (a.keySpecs?.rangeKm ?? 0)
    }[sort];
    return [...list].sort(by);
  }, [vehicles, category, battery, price, sort]);

  const filtered = category !== initialCategory || battery || price;
  const reset = () => { setCategory(initialCategory); setBattery(''); setPrice(''); setSort('featured'); };

  return (
    <div className="min-h-screen bg-[#F4F1E9]">
      <PageHero eyebrow={eyebrow} title={heading} subtitle={subtitle} crumbs={[{ label: 'Electric vehicles', href: initialCategory ? '/electric-vehicles' : undefined }, ...(initialCategory ? [{ label: heading }] : [])]} />

      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-8 pb-24">
        {/* filters */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-8">
          <div className="flex gap-2 overflow-x-auto h-scroller -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap" role="group" aria-label="Category">
            <Pill active={!category} onClick={() => setCategory('')} count={vehicles.length}>All models</Pill>
            {cats.map((c) => (
              <Pill key={c.slug} active={category === c.slug} onClick={() => setCategory(c.slug)} count={vehicles.filter((p) => p.category?.slug === c.slug).length}>
                {c.name}
              </Pill>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {batteryOptions.length > 2 && <Select label="Battery type" value={battery} onChange={setBattery} options={batteryOptions} />}
            {anyPrice && <Select label="Price range" value={price} onChange={setPrice} options={PRICE} />}
            <Select label="Sort by" value={sort} onChange={setSort} options={sortOptions} />
            {filtered && (
              <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-[13px] text-[#087B45] font-semibold px-2 py-2 hover:underline">
                <X className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>
        </div>

        <p className="text-[13px] text-[#5E6466] mb-5" aria-live="polite">
          Showing <strong className="text-[#101719]">{results.length}</strong> of {vehicles.length} Tunwal models
        </p>

        {results.length === 0 ? (
          <EmptyState
            title="No model matches those filters"
            description="Try another battery type or price range — or ask us, and we'll suggest the closest fit."
            ctaText="Clear filters"
            onCta={reset}
            ctaUrl="/electric-vehicles"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
            {results.map((p, i) => (
              <ProductCard key={p._id || p.slug} product={p} priority={i < 3} onEnquire={(product) => setEnquire(product)} />
            ))}
          </div>
        )}

        {/* help strip */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/compare" className="group rounded-[24px] bg-[#101719] text-white p-7 flex items-center justify-between gap-6">
            <span>
              <span className="flex items-center gap-2 font-label text-[11px] uppercase tracking-[0.2em] text-[#F5A900]"><Scale className="w-3.5 h-3.5" /> Compare</span>
              <span className="block display-wide text-xl mt-2">Put up to three models side by side</span>
            </span>
            <ArrowUpRight className="w-5 h-5 shrink-0 transition-transform group-hover:rotate-45" />
          </Link>
          <Link href="/book-test-ride" className="group rounded-[24px] bg-[#087B45] text-white p-7 flex items-center justify-between gap-6">
            <span>
              <span className="font-label text-[11px] uppercase tracking-[0.2em] text-white/70">Test ride</span>
              <span className="block display-wide text-xl mt-2">Ride before you decide — free, at our showroom</span>
            </span>
            <ArrowUpRight className="w-5 h-5 shrink-0 transition-transform group-hover:rotate-45" />
          </Link>
        </div>

        <p className="text-xs text-[#5E6466] mt-8 max-w-3xl leading-relaxed">
          {anyPrice ? 'Prices are Tunwal E-Motors’ ex-showroom prices; your on-road price depends on the build, insurance and accessories. ' : 'For prices and current offers, call, WhatsApp or visit the showroom. '}Range figures are manufacturer claims and vary with load, road and riding style.
        </p>
      </div>

      <EnquiryModal open={!!enquire} product={enquire} source="website_enquiry" intent="best_price" onClose={() => setEnquire(null)} />
    </div>
  );
}
