'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Battery, Gauge, Leaf, Lock, ShieldCheck, Smartphone, Wrench, Zap } from 'lucide-react';
import Reveal from '@/components/Reveal';
import { formatINR, getProductMainImage } from '@/utils/format';

const TECH_ICONS = { battery: Battery, zap: Zap, gauge: Gauge, wrench: Wrench, leaf: Leaf, lock: Lock, shield: ShieldCheck };

function ModelCard({ product, numLabel, primary = false }) {
  const variants = (product?.variants || []).filter((v) => v.status !== 'inactive');
  const [selectedIdx, setSelectedIdx] = useState(0);
  if (!product) return null;
  const activeVar = variants[selectedIdx] || null;
  const imgUrl = getProductMainImage(product, activeVar);
  const price = activeVar?.pricing?.offerPrice || activeVar?.pricing?.regularPrice || product.pricing?.startingPrice || product.pricing?.regularPrice;

  return (
    <div
      className={`group relative rounded-[32px] overflow-hidden border border-white/15 bg-gradient-to-br from-[#1F292C]/80 via-[#161E21]/85 to-[#0A0F10]/95 backdrop-blur-xl transition-all duration-300 hover:border-[#F5A900]/45 ${
        primary ? 'p-6 sm:p-8 lg:p-10' : 'p-6 sm:p-7'
      }`}
    >
      {/* Subtle translucent rim light */}
      <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#087B45]/15 blur-[80px] pointer-events-none" />

      <div className={`relative z-10 grid grid-cols-1 ${primary ? 'md:grid-cols-12 gap-6 items-center' : 'gap-5'}`}>
        {/* Left info block */}
        <div className={primary ? 'md:col-span-5 space-y-4' : 'space-y-3'}>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-[#F5A900] text-[#101719] font-label font-extrabold text-[11px]">
              {numLabel}
            </span>
            {product.isDemoData && (
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-white/75">
                Demo Model
              </span>
            )}
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/55 font-label">BALAJI EV SERIES</p>
            <h3 className={`font-serif-display font-medium text-white leading-tight ${primary ? 'text-3xl sm:text-4xl lg:text-[37px]' : 'text-2xl sm:text-3xl'}`}>
              {product.name.replace(/\s*\(Sample\)/i, '')}
            </h3>
            <p className="text-xs text-white/65 mt-1 line-clamp-2">{product.shortDescription}</p>
          </div>

          {/* Colour Dots */}
          {variants.length > 0 && (
            <div className="flex items-center gap-2 pt-0.5">
              {variants.slice(0, 5).map((v, i) => (
                <button
                  key={v._id || i}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  title={v.color?.name || v.name}
                  className={`w-4 h-4 rounded-full border-2 transition ${
                    selectedIdx === i ? 'border-[#F5A900] scale-110' : 'border-white/30'
                  }`}
                  style={{ backgroundColor: v.color?.hex || '#087B45' }}
                />
              ))}
              {activeVar && <span className="text-[11px] text-white/60 ml-1">{activeVar.color?.name || activeVar.name}</span>}
            </div>
          )}

          {/* Compact spec table — straight from AeroFlux 2/5 */}
          <div className="space-y-1.5 py-3 border-y border-white/10 text-xs">
            <div className="flex justify-between">
              <span className="text-white/55">Top Speed</span>
              <span className="font-semibold text-white">{product.keySpecs?.maxSpeed ? `${product.keySpecs.maxSpeed} km/h` : 'Verify'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/55">Range (Est.)</span>
              <span className="font-semibold text-white">{product.keySpecs?.rangeKm ? `${product.keySpecs.rangeKm} km` : 'Verify'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/55">Battery / Price</span>
              <span className="font-semibold text-[#F5A900]">{product.keySpecs?.batteryType || 'EV'} · {formatINR(price, 'Enquire')}</span>
            </div>
          </div>

          <Link
            href={`/electric-vehicles/${product.slug}`}
            className={primary ? 'btn-lime !py-2.5 !px-5 !text-xs' : 'btn-outline-light !py-2 !px-4 !text-xs'}
          >
            {primary ? 'Explore Model' : 'Explore'} <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Right scooter image */}
        <Link
          href={`/electric-vehicles/${product.slug}`}
          className={`block rounded-2xl overflow-hidden bg-[#0A0F10] border border-white/10 ${
            primary ? 'md:col-span-7 aspect-[16/11]' : 'aspect-[16/10] order-first'
          }`}
        >
          <img
            key={imgUrl}
            src={imgUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
      </div>
    </div>
  );
}

export default function FeaturedProductsSection({ section, products = [], features = [] }) {
  const assigned = (section.productIds || []).filter((p) => p && typeof p === 'object' && p.slug);
  const items = (assigned.length ? assigned : products).slice(0, 3);
  const techItems = features.filter((f) => f.group === 'technology' && f.isActive !== false).slice(0, 4);

  if (!items.length) return null;
  const [first, second, third] = items;

  return (
    <section className="bg-[#101719] text-white py-20 lg:py-24 relative overflow-hidden">
      <div className="absolute -left-40 top-1/4 w-[500px] h-[500px] rounded-full bg-[#087B45]/25 blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10 space-y-12">
        {/* ROW 1: "Built for Every You." left + Signature Card 01 right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <Reveal className="lg:col-span-4 space-y-5">
            {section.eyebrow && <p className="eyebrow text-[#F5A900]">{section.eyebrow}</p>}
            <h2 className="font-serif-display text-5xl sm:text-6xl font-medium leading-[1.03]">
              {section.heading || 'Built for Every You.'}
            </h2>
            {section.subtitle && (
              <p className="text-sm text-white/70 leading-relaxed max-w-sm">{section.subtitle}</p>
            )}
            <div className="pt-1">
              <Link href={section.ctaUrl || '/compare'} className="btn-outline-light !py-2.5 !px-5 !text-xs">
                {section.ctaText || 'Compare Models'} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={90} className="lg:col-span-8">
            <ModelCard product={first} numLabel="01" primary />
          </Reveal>
        </div>

        {/* ROW 2: Card 02 + Card 03 side by side */}
        {(second || third) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {second && (
              <Reveal delay={60}>
                <ModelCard product={second} numLabel="02" />
              </Reveal>
            )}
            {third && (
              <Reveal delay={120}>
                <ModelCard product={third} numLabel="03" />
              </Reveal>
            )}
          </div>
        )}

        {/* ROW 3: "POWERED BY INNOVATION" — AeroFlux 2/5 integrated row */}
        {techItems.length > 0 && (
          <div className="pt-8 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <Reveal className="lg:col-span-3 space-y-4">
              <p className="eyebrow text-[#F5A900]">POWERED BY INNOVATION</p>
              <h3 className="font-serif-display text-3xl sm:text-4xl font-medium leading-tight">
                Intelligence in every layer.
              </h3>
              <p className="text-xs text-white/65 leading-relaxed">
                From battery guidance to charging care and dependable servicing, every detail builds rider confidence.
              </p>
              <Link href="/technology" className="inline-flex items-center gap-1.5 text-xs font-label font-semibold text-[#F5A900] hover:underline">
                Explore Technology <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Reveal>

            <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {techItems.map((item, idx) => {
                const Icon = TECH_ICONS[item.icon] || Zap;
                return (
                  <Reveal key={item._id || idx} delay={idx * 60}>
                    <div className="glass-dark rounded-[24px] p-5 h-full flex flex-col justify-between hover:border-[#F5A900]/45 transition">
                      <div>
                        <div className="w-10 h-10 rounded-xl bg-[#F5A900]/15 text-[#F5A900] flex items-center justify-center mb-4">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h4 className="font-serif-display text-lg text-white leading-snug mb-2">{item.heading}</h4>
                        <p className="text-xs text-white/65 leading-relaxed">{item.description}</p>
                      </div>
                      <Link href="/technology" className="inline-flex items-center gap-1 text-[11px] text-[#F5A900] font-semibold mt-4 hover:underline">
                        Learn more <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        )}

        {/* ROW 4: Compact rounded "Your Ride. Your Way." horizontal teaser banner */}
        <Reveal>
          <div className="rounded-[32px] bg-gradient-to-r from-[#161E21] via-[#1F292C] to-[#161E21] border border-white/12 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F5A900]/15 border border-[#F5A900]/30 text-[#F5A900] flex items-center justify-center shrink-0">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#F5A900] font-label">RIDE COMPANION</p>
                <h4 className="font-serif-display text-2xl sm:text-3xl text-white">Your Ride. Your Way.</h4>
                <p className="text-xs text-white/70 max-w-md">Compare models, estimate EMIs, inspect colour finishes, and book your showroom visit online.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs text-white/80 shrink-0">
              <span>⚡ Live Colour Variants</span>
              <span>📊 Side-by-Side Compare</span>
              <span>🧮 Indicative EMI Tool</span>
              <span>📅 Instant Test Ride Slot</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
