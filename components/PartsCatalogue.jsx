'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search, X } from 'lucide-react';
import Picture from '@/components/Picture';
import { getWhatsAppUrl } from '@/utils/format';
import { PART_CATALOGUES, groupedParts, partImage } from '@/lib/parts';

const TILE_SIZES = '(min-width: 1280px) 15vw, (min-width: 1024px) 20vw, (min-width: 640px) 28vw, 44vw';

// Spare parts by model (tabs), grouped, with a name search. ?model=<key> opens a model's tab.
export default function PartsCatalogue({ whatsappNumber = '' }) {
  const [active, setActive] = useState(PART_CATALOGUES[0].key);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get('model');
    if (want && PART_CATALOGUES.some((c) => c.key === want)) setActive(want);
  }, []);

  const choose = (key) => {
    setActive(key);
    setQuery('');
    const url = new URL(window.location.href);
    url.searchParams.set('model', key);
    window.history.replaceState(null, '', url);
  };

  const catalogue = PART_CATALOGUES.find((c) => c.key === active) || PART_CATALOGUES[0];
  const q = query.trim().toLowerCase();
  const groups = useMemo(
    () => groupedParts(catalogue)
      .map((g) => ({ ...g, parts: q ? g.parts.filter((p) => p.name.toLowerCase().includes(q)) : g.parts }))
      .filter((g) => g.parts.length),
    [catalogue, q]
  );
  const shown = groups.reduce((n, g) => n + g.parts.length, 0);
  const forModel = catalogue.productSlug ? `Tunwal ${catalogue.model}` : 'Tunwal scooter';
  const noun = catalogue.noun || `${catalogue.model} parts`;
  const askFor = (name) => getWhatsAppUrl(whatsappNumber, `Hello Balaji EV Motors, I need a ${name} for my ${forModel}.${catalogue.productSlug ? '' : ' Model: '}`);

  return (
    <div>
      <div role="tablist" aria-label="Choose your model, or batteries and chargers" className="flex flex-wrap gap-2 mb-5">
        {PART_CATALOGUES.map((c) => {
          const on = c.key === catalogue.key;
          return (
            <button
              key={c.key}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="parts-panel"
              onClick={() => choose(c.key)}
              className={`px-4 py-2.5 rounded-full text-sm font-semibold border transition ${on ? 'bg-[#101719] text-white border-[#101719]' : 'border-[#101719]/15 hover:border-[#101719]/40'}`}
            >
              {c.model} <span className={`ml-1 text-xs ${on ? 'text-white/60' : 'text-[#5E6466]'}`}>{c.parts.length}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-8">
        <label className="relative flex-1 max-w-md">
          <span className="sr-only">Search {noun}</span>
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#5E6466]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${catalogue.parts.length} ${noun}…`}
            className="w-full rounded-full border border-[#101719]/15 bg-white pl-11 pr-10 py-3 text-sm outline-none focus:border-[#101719]/50"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#5E6466] hover:text-[#101719]">
              <X className="w-4 h-4" />
            </button>
          )}
        </label>
        {!q && (
          <nav aria-label="Part groups" className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <a key={g.key} href={`#parts-${g.key}`} className="px-3.5 py-2 rounded-full border border-[#101719]/15 text-xs font-semibold hover:bg-[#101719] hover:text-white transition">
                {g.title} <span className="opacity-60">{g.parts.length}</span>
              </a>
            ))}
          </nav>
        )}
      </div>

      <div id="parts-panel" role="tabpanel" aria-label={noun} className="space-y-12">
        {catalogue.productSlug && (
          <p className="text-sm text-[#4A5356] -mt-4">
            Parts for the{' '}
            <Link href={`/electric-vehicles/${catalogue.productSlug}`} className="font-semibold text-[#087B45] hover:underline">Tunwal {catalogue.model}</Link>
            {q && <> · {shown} match{shown === 1 ? '' : 'es'}</>}
          </p>
        )}
        {groups.length === 0 && (
          <p className="text-sm text-[#4A5356]">
            Nothing in {noun} called &ldquo;{query}&rdquo;. <a href="#enquire" className="font-semibold text-[#087B45] hover:underline">Ask us</a>, we may still have it.
          </p>
        )}
        {groups.map((g) => (
          <div key={`${catalogue.key}-${g.key}`} id={`parts-${g.key}`} className="scroll-mt-28">
            <h3 className="font-label text-[11px] uppercase tracking-[0.2em] text-[#5E6466] mb-4">{g.title}</h3>
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {g.parts.map((part) => {
                const ask = askFor(part.name);
                return (
                  <li key={part.name} className="group rounded-[22px] bg-white border border-[#101719]/[0.08] overflow-hidden flex flex-col hover:border-[#101719]/20 hover:shadow-[0_24px_50px_-30px_rgba(16,23,25,0.35)] transition">
                    <div className="relative aspect-[4/3] bg-white border-b border-[#101719]/[0.06]">
                      <Picture src={partImage(catalogue, part.slug)} alt={`${part.name} — ${forModel} spare part`} loading="lazy" sizes={TILE_SIZES} className="absolute inset-0 w-full h-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.05]" />
                    </div>
                    <div className="p-4 flex flex-col gap-2 flex-1">
                      <p className="font-semibold text-sm leading-snug">{part.name}</p>
                      <a
                        href={ask || '#enquire'}
                        {...(ask ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-[#087B45] hover:gap-1.5 transition-all"
                      >
                        Ask for this part <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
