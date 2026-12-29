'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useReveal } from '@/components/motion/useReveal';
import ProductStage from '@/components/ProductStage';
import { formatINR } from '@/utils/format';
import { mainImage, priceFrom } from '@/utils/product';

// Card layouts by number of categories, so the grid is always filled with no empty corner.
// `tall` cards stage the vehicle above the text; the others put it on the right.
const TALL = 'min-h-[440px] md:min-h-[560px]';
const WIDE = 'min-h-[300px]';
const LAYOUTS = {
  1: [{ tall: true, className: `md:col-span-12 ${TALL}` }],
  2: [
    { tall: true, pad: 'px-[8%] pt-[16%] pb-[22%] lg:pt-[8%] lg:pb-[15%]', className: `md:col-span-6 lg:col-span-7 ${TALL}` },
    { tall: true, className: `md:col-span-6 lg:col-span-5 ${TALL}` }
  ],
  3: [
    { tall: true, className: `md:col-span-7 md:row-span-2 ${TALL} md:min-h-[620px]` },
    { className: `md:col-span-5 ${WIDE}` },
    { className: `md:col-span-5 ${WIDE}` }
  ],
  4: Array(4).fill({ className: `md:col-span-6 ${WIDE}` })
};
LAYOUTS[5] = [...LAYOUTS[3], ...LAYOUTS[4].slice(0, 2)];

export default function RangeSection({ section = {}, categories = [], vehicles = [] }) {
  const root = useRef(null);
  useReveal(root, [categories.length]);
  if (!categories.length) return null;
  const shown = categories.slice(0, 5);
  const layout = LAYOUTS[shown.length];

  return (
    <section ref={root} id="ev-range" className="relative z-10 -mt-16 rounded-t-[40px] sm:rounded-t-[64px] bg-[#F4F1E9] text-[#101719] pt-20 sm:pt-28 pb-20 sm:pb-28">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7">
            <p data-reveal="up" className="eyebrow text-[#087B45] mb-5">
              <span className="tri-stripe"><i /><i /><i /></span>
              {section.eyebrow || 'The Tunwal range'}
            </p>
            <h2 data-split className="display-x text-[clamp(1.95rem,4.28vw,3.87rem)]">{section.heading || 'One showroom. Every journey.'}</h2>
          </div>
          <p data-reveal="up" data-delay="0.15" className="lg:col-span-4 lg:col-start-9 text-[14px] text-[#5E6466] leading-relaxed">
            {section.subtitle || 'Electric scooters for the daily commute, three-wheelers for independent mobility — see them side by side at our showroom.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {shown.map((cat, idx) => {
            const { tall, pad, className } = layout[idx];
            const models = vehicles.filter((p) => p.category?.slug === cat.slug);
            const hero = models[0];
            const img = cat.image?.url || (hero && mainImage(hero));
            const from = models.length ? Math.min(...models.map((p) => priceFrom(p) || Infinity)) : null;
            return (
              <Link
                key={cat._id || cat.slug}
                href={`/categories/${cat.slug}`}
                data-reveal="clip"
                data-delay={(idx % 3) * 0.08}
                className={`group relative overflow-hidden rounded-[28px] text-white isolate flex ${className}`}
              >
                <ProductStage
                  src={img}
                  alt={cat.image?.alt || cat.name}
                  className="absolute inset-0"
                  sizes="(min-width: 768px) 55vw, 92vw"
                  pad={pad || (tall ? 'px-[8%] pt-[16%] pb-[22%]' : 'pl-[42%] pr-[4%] pt-[12%] pb-[12%]')}
                  imgClassName="transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/90 via-transparent to-[#0A0F10]/40" />

                <div className="relative z-10 w-full flex flex-col justify-between p-6 sm:p-8">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-label text-[11px] tracking-[0.22em] text-white/55">0{idx + 1}</span>
                    <span className="font-label text-[11px] tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15">
                      {models.length} model{models.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <div className="max-w-md">
                      <h3 className={`display-wide leading-[1.02] ${tall ? 'text-3xl lg:text-5xl' : 'text-2xl sm:text-3xl'}`}>{cat.name}</h3>
                      {models.length > 0 && <p className="text-[13px] text-white/60 mt-2">{models.map((m) => m.name).join(' · ')}</p>}
                      {from && Number.isFinite(from) && <p className="text-[13px] mt-1"><span className="text-white/50">From </span><span className="font-semibold">{formatINR(from)}</span><span className="text-white/50"> ex-showroom</span></p>}
                    </div>
                    <span className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center transition-all duration-500 group-hover:bg-[#F5A900] group-hover:border-[#F5A900] group-hover:text-[#101719] group-hover:rotate-45">
                      <ArrowUpRight className="w-5 h-5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
