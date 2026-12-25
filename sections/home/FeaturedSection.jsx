'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BatteryCharging, Gauge, Package, PlugZap, Route, Zap } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from '@/lib/gsap';
import { useReveal } from '@/components/motion/useReveal';
import ProductStage from '@/components/ProductStage';
import { preloadPicture } from '@/components/Picture';
import { hasPrice, mainImage, priceLabel, priceText, rangeText } from '@/utils/product';
import { cleanName, isVerifiedSpec } from './homeUtils';

const STAGE_SIZES = '(min-width: 1024px) 55vw, 92vw';

function buildChapters(product) {
  const s = product?.keySpecs || {};
  const builds = product?.configurations || [];
  const list = [
    rangeText(product) && { key: 'range', icon: Route, label: 'Range', value: rangeText(product).replace(/ km$/, ''), unit: 'km', note: 'Manufacturer-claimed range per full charge. Real-world range varies with load, road and riding style.' },
    isVerifiedSpec(s.maxSpeed) && { key: 'speed', icon: Gauge, label: 'Top speed', value: s.maxSpeed, unit: 'km/h', note: 'Low-speed EV: no driving licence and no vehicle registration needed.' },
    isVerifiedSpec(s.batteryType) && {
      key: 'battery',
      icon: BatteryCharging,
      label: 'Battery',
      value: s.batteryType,
      unit: '',
      note: builds.length > 1 ? `Offered in ${builds.length} builds: ${builds.map((c) => c.name).join(', ')}.` : `${s.batteryCapacity || ''} pack on a ${s.operatingVoltage || ''} system.`.trim()
    },
    isVerifiedSpec(s.chargingTime) && { key: 'charge', icon: PlugZap, label: 'Full charge', value: s.chargingTime, unit: '', note: 'Charges from a standard household socket — overnight at home or during the working day.' },
    isVerifiedSpec(s.motorType) && { key: 'motor', icon: Zap, label: 'Motor', value: 'BLDC', unit: s.operatingVoltage || '', note: 'Brushless hub motor: quiet, smooth pick-up with almost nothing to maintain.' },
    isVerifiedSpec(s.loadCapacity) && { key: 'load', icon: Package, label: 'Load capacity', value: s.loadCapacity.replace(/ kg$/, ''), unit: 'kg', note: 'Rider, pillion and luggage combined, as rated by the manufacturer.' }
  ];
  return list.filter(Boolean).slice(0, 5);
}

export default function FeaturedSection({ section = {}, products = [], onEnquire }) {
  const root = useRef(null);
  const stageImg = useRef(null);
  const items = useMemo(() => products.filter((p) => p?.slug).slice(0, 3), [products]);
  const [pIdx, setPIdx] = useState(0);
  const [active, setActive] = useState(0);
  useReveal(root, [items.length]);

  const product = items[pIdx];
  const img = product ? mainImage(product) : '';
  const chapters = product ? buildChapters(product) : [];

  // Preload the other featured models (the size the stage draws them at) so switching is instant
  useEffect(() => {
    items.forEach((p) => preloadPicture(mainImage(p), STAGE_SIZES));
  }, [items]);

  // Image transition whenever the product or colour changes
  useGSAP(
    () => {
      const el = stageImg.current;
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(el, { autoAlpha: 0, scale: 1.08, xPercent: 3 }, { autoAlpha: 1, scale: 1, xPercent: 0, duration: 1.1, ease: 'expo.out' });
    },
    { dependencies: [img], scope: root }
  );

  // Spec chapters drive the sticky stage readout
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`(min-width: 1024px) and ${MOTION_OK}`, () => {
        const chs = gsap.utils.toArray('.fx-chapter', root.current);
        chs.forEach((ch, i) => {
          ScrollTrigger.create({ trigger: ch, start: 'top 60%', end: 'bottom 60%', onToggle: (self) => self.isActive && setActive(i) });
          gsap.fromTo(ch.querySelector('.fx-chapter-inner'), { autoAlpha: 0.25 }, { autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: ch, start: 'top 75%', end: 'top 45%', scrub: true } });
        });
        const bar = root.current.querySelector('.fx-progress');
        if (bar && chs.length) {
          gsap.fromTo(bar, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: chs[0], start: 'top 60%', endTrigger: chs[chs.length - 1], end: 'bottom 60%', scrub: true } });
        }
      });
      return () => mm.revert();
    },
    { dependencies: [pIdx, chapters.length], scope: root, revertOnUpdate: true }
  );

  if (!product) return null;
  const current = chapters[active] || chapters[0];
  const name = cleanName(product.name);

  return (
    <section ref={root} id="featured" className="relative rounded-[40px] sm:rounded-[64px] bg-[#EAE5D8] text-[#101719] pt-20 sm:pt-28 pb-16 sm:pb-24">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10 sm:mb-14">
          <div className="max-w-3xl">
            <p data-reveal="up" className="eyebrow text-[#087B45] mb-5">{section.eyebrow || 'Featured electric vehicles'}</p>
            <h2 data-split className="display-x text-[clamp(1.95rem,4.28vw,3.87rem)]">{section.heading || 'Built for every you.'}</h2>
          </div>
          {items.length > 1 && (
            <div data-reveal="up" role="tablist" aria-label="Featured models" className="flex flex-wrap gap-2 p-1.5 rounded-full bg-white/60 border border-[#101719]/10 self-start lg:self-auto">
              {items.map((p, i) => (
                <button
                  key={p._id || p.slug}
                  role="tab"
                  aria-selected={i === pIdx}
                  onClick={() => { setPIdx(i); setActive(0); }}
                  className={`px-4 sm:px-5 py-2.5 rounded-full text-[13px] font-label font-bold transition ${i === pIdx ? 'bg-[#101719] text-white' : 'text-[#101719]/70 hover:text-[#101719]'}`}
                >
                  {cleanName(p.name)}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          {/* sticky stage */}
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-24">
              <div className="relative rounded-[32px] overflow-hidden bg-[#0A0F10] text-white aspect-[4/3.4] sm:aspect-[4/3] lg:aspect-auto lg:h-[calc(100vh-8rem)] lg:max-h-[760px] isolate">
                <div ref={stageImg} key={img} className="absolute inset-0">
                  <ProductStage src={img} alt={`Tunwal ${name}`} className="absolute inset-0" sizes={STAGE_SIZES} pad="pl-[4%] pr-[8%] lg:pr-[26%] pt-[22%] lg:pt-[14%] pb-[20%] lg:pb-[16%]" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/90 via-transparent to-[#0A0F10]/50" />
                <div aria-hidden="true" className="absolute -top-6 left-6 display-x text-[16vw] lg:text-[9vw] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.14)] whitespace-nowrap select-none pointer-events-none">
                  {name.split(' ').slice(-1)[0]}
                </div>

                <div className="absolute top-5 left-5 right-5 sm:top-7 sm:left-7 sm:right-7 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-label text-[10px] tracking-[0.24em] uppercase text-white/55">Tunwal · {product.category?.name || 'Electric vehicle'}</p>
                    <h3 className="display-wide text-2xl sm:text-4xl mt-1">{name}</h3>
                  </div>

                </div>

                {/* live readout of the active spec chapter */}
                {current && (
                  <div className="hidden lg:block absolute right-7 bottom-28 text-right" aria-live="polite">
                    <p className="font-label text-[10px] tracking-[0.24em] uppercase text-[#F5A900]">{current.label}</p>
                    <p key={current.key} className="display-x text-6xl xl:text-7xl mt-1 animate-[fadeIn_.5s_ease]">
                      {current.value}
                      {current.unit && <span className="text-xl xl:text-2xl text-white/60 ml-2 normal-case tracking-normal">{current.unit}</span>}
                    </p>
                  </div>
                )}

                <div className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-7 flex flex-wrap items-end justify-between gap-4">
                  <div className="glass-dark rounded-2xl px-4 py-3 text-[12px] text-white/70 max-w-[60%]">
                    {(product.configurations || []).length > 1 ? `${product.configurations.length} builds available` : product.keySpecs?.batteryCapacity ? `${product.keySpecs.batteryCapacity} battery` : 'Ask us about builds'}
                  </div>
                  {hasPrice(product) && (
                    <div className="text-right">
                      <p className="text-[10px] font-label uppercase tracking-[0.2em] text-white/55">{priceLabel(product)}</p>
                      <p className="display-wide text-xl sm:text-2xl">{priceText(product)}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* spec chapters */}
          <div className="lg:col-span-5 relative">
            <div aria-hidden="true" className="hidden lg:block absolute left-0 top-0 bottom-0 w-px bg-[#101719]/10">
              <div className="fx-progress absolute inset-0 origin-top bg-gradient-to-b from-[#D71920] via-[#F5A900] to-[#087B45] scale-y-0" />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-0 lg:pl-10">
              {chapters.map((c, i) => {
                const Icon = c.icon;
                return (
                  <article key={`${product.slug}-${c.key}`} className={`fx-chapter lg:min-h-[46vh] lg:flex lg:items-center ${(chapters.length % 2 === 1 && i === chapters.length - 1) ? 'col-span-2 lg:col-span-1' : ''}`}>
                    <div className={`fx-chapter-inner w-full rounded-[24px] lg:rounded-none bg-white/60 lg:bg-transparent border border-[#101719]/[0.08] lg:border-0 p-5 lg:p-0`}>
                      <div className="flex items-center gap-3 mb-3 lg:mb-5">
                        <span className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${active === i ? 'bg-[#101719] text-[#F5A900]' : 'bg-[#101719]/[0.06] text-[#101719]'}`}>
                          <Icon className="w-[18px] h-[18px]" />
                        </span>
                        <span className="font-label text-[11px] tracking-[0.22em] uppercase text-[#5E6466]">0{i + 1} · {c.label}</span>
                      </div>
                      <p className="display-x text-4xl sm:text-5xl lg:text-7xl">
                        {c.value}
                        {c.unit && <span className="text-base sm:text-xl lg:text-2xl text-[#5E6466] ml-2 normal-case tracking-normal font-semibold">{c.unit}</span>}
                      </p>
                      <p className="hidden sm:block text-sm text-[#5E6466] leading-relaxed mt-3 lg:mt-5 max-w-sm">{c.note}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="lg:pl-10 pt-8 lg:pt-4 lg:pb-10">
              <p className="text-sm text-[#5E6466] mb-5 max-w-sm">
                {hasPrice(product)
                  ? 'Ex-showroom price from Tunwal E-Motors. Your on-road price and current offers are confirmed by our advisors.'
                  : 'Ask us for the price and current offers — our advisors confirm everything at the showroom.'}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link data-magnetic href={`/electric-vehicles/${product.slug}`} className="btn-forest !py-3.5 !px-6">
                  View Specifications <ArrowUpRight className="w-4 h-4" />
                </Link>
                <button data-magnetic type="button" onClick={() => onEnquire?.(product)} className="btn-lime !py-3.5 !px-6">
                  Get Best Price <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
