'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, BatteryCharging, Gauge, PlugZap, Route, Scale } from 'lucide-react';
import { useCompare } from '@/context/CompareContext';
import ProductStage from './ProductStage';
import { batteryText, chargeText, colours, hasPrice, mainImage, priceLabel, priceText, rangeText, speedText } from '@/utils/product';

export default function ProductCard({ product, dark = false, onEnquire, priority = false }) {
  const compare = useCompare();
  const compared = compare?.isCompared(product.slug);
  const finishes = colours(product);
  const [finish, setFinish] = useState(0);
  const picked = finishes.length > 1 ? finishes[finish] : null;
  const href = `/electric-vehicles/${product.slug}${picked && finish > 0 ? `?colour=${encodeURIComponent(picked.name)}` : ''}`;
  const specs = [
    { icon: Route, label: 'Range', value: rangeText(product) },
    { icon: Gauge, label: 'Top speed', value: speedText(product) },
    { icon: BatteryCharging, label: 'Battery', value: batteryText(product, true) },
    { icon: PlugZap, label: 'Charging', value: chargeText(product) }
  ].filter((s) => s.value);

  const muted = dark ? 'text-white/55' : 'text-[#5E6466]';

  return (
    <article
      className={`group relative rounded-[26px] overflow-hidden border flex flex-col transition-all duration-500 ${
        dark ? 'bg-[#121A1C] border-white/[0.08] hover:border-[#F5A900]/40 text-white' : 'bg-white border-[#101719]/[0.08] hover:border-[#101719]/20 hover:shadow-[0_30px_60px_-30px_rgba(16,23,25,0.35)] text-[#101719]'
      }`}
    >
      <Link href={href} aria-label={`${product.name} — view details`} className="block">
        <ProductStage
          key={picked?.images[0]?.url || 'main'}
          src={picked?.own ? picked.images[0].url : mainImage(product)}
          alt={`Tunwal ${product.name}${picked ? ` in ${picked.name}` : ''}`}
          tone={dark ? 'dark' : 'light'}
          priority={priority}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
          className="aspect-[4/3]"
          imgClassName="transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.045]"
        >
          <span className={`absolute top-4 left-4 font-label text-[10px] tracking-[0.2em] uppercase px-3 py-1.5 rounded-full ${dark ? 'bg-white/10 text-white/80' : 'bg-white text-[#101719]/70 shadow-sm'}`}>
            {product.category?.name || 'Electric vehicle'}
          </span>
        </ProductStage>
      </Link>

      {product.productType === 'vehicle' && compare && (
        <button
          type="button"
          onClick={() => compare.toggleCompare(product.slug)}
          aria-pressed={!!compared}
          className={`absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition ${
            compared ? 'bg-[#F5A900] text-[#101719] border-[#F5A900]' : dark ? 'bg-black/40 text-white border-white/20 hover:bg-black/60' : 'bg-white/90 text-[#101719] border-[#101719]/10 hover:border-[#101719]/30'
          }`}
        >
          <Scale className="w-3.5 h-3.5" /> {compared ? 'Added' : 'Compare'}
        </button>
      )}

      <div className="p-5 sm:p-6 flex flex-col flex-1">
        <p className={`font-label text-[10px] tracking-[0.22em] uppercase ${dark ? 'text-[#F5A900]' : 'text-[#087B45]'}`}>Tunwal</p>
        <Link href={href} className="mt-1">
          <h3 className="display-wide text-xl sm:text-2xl leading-tight">{product.name}</h3>
        </Link>
        {product.shortDescription && <p className={`text-sm mt-1.5 line-clamp-1 ${muted}`}>{product.shortDescription}</p>}

        {finishes.length > 1 && (
          <div className="flex items-center gap-2 mt-3" role="radiogroup" aria-label={`${product.name} colours`}>
            {finishes.map((c, i) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={i === finish}
                aria-label={c.name}
                title={c.name}
                onClick={() => setFinish(i)}
                className={`w-5 h-5 rounded-full border transition ${i === finish ? (dark ? 'ring-2 ring-[#F5A900] ring-offset-2 ring-offset-[#121A1C]' : 'ring-2 ring-[#101719] ring-offset-2') : ''} ${dark ? 'border-white/30' : 'border-[#101719]/20'}`}
                style={{ background: c.hex }}
              />
            ))}
            <span className={`text-xs ml-1 ${muted}`}>{finishes[finish]?.name}</span>
          </div>
        )}

        {specs.length > 0 && (
          <dl className={`grid grid-cols-2 gap-x-4 gap-y-3 my-5 py-4 border-y ${dark ? 'border-white/10' : 'border-[#101719]/[0.08]'}`}>
            {specs.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="min-w-0">
                  <dt className={`flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] ${muted}`}>
                    <Icon className="w-3 h-3" /> {s.label}
                  </dt>
                  <dd className="font-label font-bold text-[13px] mt-0.5 truncate">{s.value}</dd>
                </div>
              );
            })}
          </dl>
        )}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
          <div>
            {hasPrice(product) ? (
              <>
                <span className={`block text-[10px] uppercase tracking-[0.14em] ${muted}`}>{priceLabel(product)}</span>
                <span className="font-label text-xl font-bold">{priceText(product)}</span>
              </>
            ) : (
              <>
                <span className={`block text-[10px] uppercase tracking-[0.14em] ${muted}`}>Price</span>
                <span className="font-label text-[15px] font-bold">Ask the showroom</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onEnquire && (
              <button type="button" onClick={() => onEnquire(product)} className={`${dark ? 'btn-outline-light' : 'btn-outline-dark'} !py-2 !px-3.5 !text-xs`}>
                Get best price
              </button>
            )}
            <Link href={href} className={`${dark ? 'btn-lime' : 'btn-forest'} !py-2 !px-3.5 !text-xs`}>
              Details <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
