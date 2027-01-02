'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, Expand } from 'lucide-react';
import LightboxModal from '@/components/LightboxModal';
import Reveal from '@/components/Reveal';
import { isCutout } from '@/utils/product';
import Picture from '@/components/Picture';

// Category order and the names visitors see. Categories with no photos are not shown.
const CATS = [
  ['all', 'All'],
  ['vehicle_displays', 'Models'],
  ['details', 'Up close'],
  ['on_the_road', 'On the road'],
  ['showroom', 'Showroom'],
  ['delivery', 'Deliveries'],
  ['customer_visits', 'Customers'],
  ['events', 'Events'],
  ['team', 'Team']
];

// Photos drawn at first, and added each time the visitor nears the end of the page.
const BATCH = 16;

const slugOf = (url = '') => (url.match(/^\/assets\/products\/([^/]+)\//) || [])[1] || '';

// Width-based column count, as Pinterest does: 2 on phones, 3 on tablets, 4 on desktops.
function useColumns() {
  const [cols, setCols] = useState(null);
  useEffect(() => {
    const pick = () => setCols(window.innerWidth < 640 ? 2 : window.innerWidth < 1024 ? 3 : 4);
    pick();
    window.addEventListener('resize', pick);
    return () => window.removeEventListener('resize', pick);
  }, []);
  return cols;
}

// Height of a tile relative to its width; cut-outs sit inside a padded stage.
function ratio(g) {
  const w = g.image?.width, h = g.image?.height;
  const r = w && h ? h / w : 1.2;
  return (isCutout(g.image?.url) ? stageRatio(g) * 1.0 : r) + 0.16; // + caption
}

// Cut-outs sit on a stage whose shape is kept between landscape and gently portrait.
function stageRatio(g) {
  const w = g.image?.width, h = g.image?.height;
  const r = w && h ? h / w : 1;
  return Math.min(Math.max(r, 0.7), g.category === 'details' ? 0.95 : 1.22);
}

// Put each photo in the shortest column so the columns end level and reading order stays left-to-right.
function distribute(items, cols) {
  const columns = Array.from({ length: cols }, () => ({ h: 0, items: [] }));
  items.forEach((g, i) => {
    const c = columns.reduce((a, b) => (b.h < a.h - 0.01 ? b : a));
    c.items.push({ g, i });
    c.h += ratio(g);
  });
  return columns.map((c) => c.items);
}

function Tile({ g, onOpen, delay, eager }) {
  const url = g.image?.url;
  const cut = isCutout(url);
  const detail = g.category === 'details';
  const w = g.image?.width, h = g.image?.height;
  // photos of unknown size get a fixed shape, so the page doesn't jump as they load
  const fixed = !cut && !(w && h);
  return (
    <Reveal delay={delay} className="mb-2.5 sm:mb-4">
      <button
        type="button"
        onClick={onOpen}
        className="group block w-full text-left"
        aria-label={`Open ${g.title}${g.caption ? ` — ${g.caption}` : ''}`}
      >
        <div
          className={`relative overflow-hidden rounded-[16px] sm:rounded-[22px] ${
            cut
              ? detail
                ? 'bg-[radial-gradient(75%_75%_at_50%_40%,#26332F_0%,#141C1B_100%)]'
                : 'bg-[radial-gradient(80%_70%_at_50%_42%,#FBF9F4_0%,#E9E4D8_100%)]'
              : 'bg-[#0A0F10]'
          }`}
        >
          {(cut || fixed) && <span aria-hidden="true" className="block" style={{ paddingTop: `${(cut ? stageRatio(g) : 1.2) * 100}%` }} />}
          {cut && !detail && <span aria-hidden="true" className="absolute left-1/2 -translate-x-1/2 bottom-[6%] w-[62%] h-[5%] rounded-[50%] bg-black/20 blur-md" />}
          <Picture
            src={url}
            alt={g.image?.alt || g.title}
            width={w || undefined}
            height={h || undefined}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            sizes="(min-width: 1400px) 325px, (min-width: 1024px) 24vw, (min-width: 640px) 32vw, 48vw"
            className={`block transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.045] ${cut ? `absolute w-auto h-auto max-w-[84%] max-h-[80%] m-auto inset-0 object-contain ${detail ? 'drop-shadow-[0_18px_24px_rgba(0,0,0,0.5)]' : 'translate-y-[2%]'}` : fixed ? 'absolute inset-0 w-full h-full object-cover' : 'relative w-full h-auto'}`}
          />
          <span className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0A0F10]/55 text-white backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition">
            <Expand className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </span>
        </div>
        <div className="px-1 pt-2 sm:pt-2.5">
          <p className="text-[12.5px] sm:text-sm font-semibold text-white leading-snug line-clamp-1">{g.title}</p>
          {g.caption && <p className="text-[11.5px] sm:text-xs text-white/50 leading-snug line-clamp-1">{g.caption}</p>}
        </div>
      </button>
    </Reveal>
  );
}

export default function GallerySection({ section = {}, gallery = [] }) {
  const [cat, setCat] = useState('all');
  const [model, setModel] = useState('');
  const [open, setOpen] = useState(null);
  const [limit, setLimit] = useState(BATCH);
  const more = useRef(null);
  const cols = useColumns();

  const items = useMemo(() => gallery.filter((g) => g.image?.url), [gallery]);
  const counts = useMemo(() => {
    const c = { all: items.length };
    items.forEach((g) => { c[g.category] = (c[g.category] || 0) + 1; });
    return c;
  }, [items]);
  const models = useMemo(() => {
    const seen = new Map();
    items.forEach((g) => { const s = slugOf(g.image.url); if (s && !seen.has(s)) seen.set(s, g.title.replace(/^Tunwal /, '')); });
    return [...seen];
  }, [items]);

  const shown = items.filter((g) => (cat === 'all' || g.category === cat) && (!model || slugOf(g.image.url) === model));
  const modelOk = cat !== 'on_the_road' && models.length > 1;
  const lightboxItems = shown.map((g) => ({ url: g.image.url, title: g.title, caption: g.caption, alt: g.image.alt, href: slugOf(g.image.url) ? `/electric-vehicles/${slugOf(g.image.url)}` : '' }));

  const drawn = shown.slice(0, limit);

  // start again at the first batch when the filter changes; add a batch near the end of the page
  useEffect(() => setLimit(BATCH), [cat, model]);
  useEffect(() => {
    if (!more.current) return undefined;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLimit((n) => n + BATCH), { rootMargin: '900px 0px' });
    io.observe(more.current);
    return () => io.disconnect();
  }, [limit, shown.length, cat, model]);

  const choose = (c) => { setCat(c); if (c === 'on_the_road') setModel(''); };

  if (!items.length) return null;

  return (
    <section className="bg-[#101719] text-white pb-20 lg:pb-28">
      {/* heading */}
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-8 sm:pb-10">
        <p className="eyebrow text-[#F5A900] mb-4">{section.eyebrow || 'Gallery'}</p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <h1 className="display-x text-[clamp(2.2rem,6vw,4.5rem)] leading-[0.95]">{section.heading || 'Gallery'}</h1>
          <p className="text-white/60 text-[15px] leading-relaxed max-w-md">
            {section.subtitle || 'Every model in the Tunwal range we sell — from every side, up close and out on the road.'}
          </p>
        </div>
      </div>

      {/* filters: scroll sideways on phones, stay in reach while browsing */}
      <div className="sticky top-[68px] [html[data-header-hidden]_&]:top-0 transition-[top] duration-500 ease-[cubic-bezier(.22,1,.36,1)] z-20 bg-[#101719]/88 backdrop-blur-xl border-y border-white/[0.07]">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto h-scroller -mx-1 px-1">
            <div className="flex gap-2 shrink-0" role="tablist" aria-label="Gallery categories">
            {CATS.filter(([k]) => counts[k]).map(([k, label]) => (
              <button
                key={k}
                role="tab"
                aria-selected={cat === k}
                onClick={() => choose(k)}
                className={`shrink-0 px-3.5 sm:px-4 py-2 rounded-full text-[12.5px] sm:text-[13px] font-label font-semibold transition ${
                  cat === k ? 'bg-[#F5A900] text-[#101719]' : 'bg-white/[0.06] text-white/75 border border-white/12 hover:bg-white/12'
                }`}
              >
                {label} <span className={cat === k ? 'text-[#101719]/55' : 'text-white/35'}>{counts[k]}</span>
              </button>
            ))}
            </div>
            {modelOk && (
              <label className="relative shrink-0 sm:ml-auto">
                <span className="sr-only">Filter by model</span>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="appearance-none bg-white/[0.06] border border-white/12 rounded-full pl-3.5 pr-8 py-2 text-[12.5px] sm:text-[13px] font-label font-semibold text-white/85 focus:outline-none focus:border-[#F5A900]"
                >
                  <option value="" className="text-black">All models</option>
                  {models.map(([s, n]) => <option key={s} value={s} className="text-black">{n}</option>)}
                </select>
                <ChevronDown className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-white/60" />
              </label>
            )}
          </div>
        </div>
      </div>

      {/* masonry */}
      <div className="max-w-[1400px] mx-auto px-2.5 sm:px-8 pt-5 sm:pt-8">
        {shown.length === 0 ? (
          <p className="text-center text-white/55 py-20">
            No photos here yet.{' '}
            <button className="underline text-white" onClick={() => { setCat('all'); setModel(''); }}>Show all</button>
          </p>
        ) : cols ? (
          <div key={`${cat}-${model}-${cols}`} className="flex gap-2.5 sm:gap-4 items-start">
            {distribute(drawn, cols).map((col, ci) => (
              <div key={ci} className="flex-1 min-w-0">
                {col.map(({ g, i }) => (
                  <Tile key={g._id || g.image.url} g={g} delay={Math.min(i % BATCH, 8) * 40} eager={i < 4} onOpen={() => setOpen(i)} />
                ))}
              </div>
            ))}
          </div>
        ) : (
          // before hydration: CSS columns give the same look without the balancing
          <div className="columns-2 sm:columns-3 lg:columns-4 gap-2.5 sm:gap-4">
            {drawn.map((g, i) => (
              <div key={g._id || g.image.url} className="break-inside-avoid">
                <Tile g={g} delay={0} eager={i < 4} onOpen={() => setOpen(i)} />
              </div>
            ))}
          </div>
        )}
        {limit < shown.length && <div ref={more} aria-hidden="true" className="h-24" />}
      </div>

      {/* next step */}
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 mt-12 sm:mt-16">
        <div className="rounded-[24px] sm:rounded-[28px] border border-white/10 bg-white/[0.03] p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="display-x text-2xl sm:text-3xl leading-tight">Seen one you like?</p>
            <p className="text-white/60 mt-2 text-[15px]">See it in person at our showroom, or take it for a test ride.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/book-test-ride" className="btn-lime !py-3 !px-5">Book a test ride <ArrowUpRight className="w-4 h-4" /></Link>
            <Link href="/electric-vehicles" className="btn-outline-light !py-3 !px-5">All models</Link>
          </div>
        </div>
        <p className="text-[11.5px] text-white/35 mt-5">Product and riding photography: Tunwal E-Motors.</p>
      </div>

      {open !== null && (
        <LightboxModal images={lightboxItems} index={open} onClose={() => setOpen(null)} onNavigate={setOpen} />
      )}
    </section>
  );
}

