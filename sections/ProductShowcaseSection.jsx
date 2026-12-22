'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Battery, Gauge, Zap } from 'lucide-react';
import { formatINR, getProductMainImage } from '@/utils/format';
import Reveal from '@/components/Reveal';

export default function ProductShowcaseSection({ section, products = [] }) {
  const assigned = (section.productIds || []).find((p) => p && typeof p === 'object' && p.slug);
  const product = assigned || products.find((p) => (p.variants || []).length > 0) || products[0];
  const variants = (product?.variants || []).filter((v) => v.status !== 'inactive');
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (!product) return null;
  const activeVariant = variants[selectedIdx] || null;
  const imgUrl = getProductMainImage(product, activeVariant);
  const displayPrice =
    activeVariant?.pricing?.offerPrice ||
    activeVariant?.pricing?.regularPrice ||
    product.pricing?.startingPrice ||
    product.pricing?.regularPrice;

  return (
    <section className="bg-[#EAE4D6] text-[#101719] py-20 lg:py-28 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          {section.eyebrow && <p className="eyebrow text-[#087B45] justify-center mb-3">{section.eyebrow}</p>}
          <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[#101719]">
            {section.heading || product.name}
          </h2>
          {section.subtitle && (
            <p className="text-sm sm:text-base text-[#5C6661] mt-3">{section.subtitle}</p>
          )}
        </div>

        {/* FLUUR-inspired framed vehicle showcase with subtle background watermark */}
        <Reveal className="rounded-[36px] bg-[#101719] text-white p-6 sm:p-10 lg:p-12 shadow-2xl border border-[#101719]/10 relative overflow-hidden">
          <div className="absolute inset-x-0 top-6 text-center pointer-events-none select-none overflow-hidden">
            <span className="font-label font-extrabold text-[11vw] lg:text-[132px] uppercase tracking-tight text-white/[0.04] whitespace-nowrap">
              {product.name.split(' ').slice(0, 2).join(' ')}
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="rounded-[28px] overflow-hidden aspect-[16/10] bg-[#0A0F10] border border-white/10 shadow-xl">
                <img
                  key={imgUrl}
                  src={imgUrl}
                  alt={`${product.name} ${activeVariant?.name || ''}`}
                  className="w-full h-full object-cover transition-all duration-500"
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-label uppercase tracking-[0.18em] text-[#F5A900] mb-2">
                  {product.category?.name || 'Featured Vehicle'}
                </p>
                <h3 className="font-serif-display text-3xl sm:text-4xl font-medium mb-3">{product.name}</h3>
                <p className="text-sm text-white/75 leading-relaxed">{product.shortDescription}</p>
              </div>

              {/* Colour Selector */}
              {variants.length > 0 && (
                <div>
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="uppercase tracking-wider text-white/60 font-semibold">Select Colour</span>
                    <span className="text-[#F5A900] font-medium">{activeVariant?.name || activeVariant?.color?.name}</span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {variants.map((v, i) => (
                      <button
                        key={v._id || i}
                        type="button"
                        onClick={() => setSelectedIdx(i)}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium transition ${
                          selectedIdx === i
                            ? 'bg-white/15 border-[#F5A900] text-white'
                            : 'bg-white/5 border-white/15 text-white/70 hover:bg-white/10'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-white/40"
                          style={{ backgroundColor: v.color?.hex || '#087B45' }}
                        />
                        {v.color?.name || v.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Specs strip */}
              <div className="grid grid-cols-3 gap-3 py-4 border-y border-white/12">
                <div>
                  <Zap className="w-4 h-4 text-[#F5A900] mb-1" />
                  <div className="font-label font-bold text-lg">{product.keySpecs?.rangeKm ? `${product.keySpecs.rangeKm} km` : 'Verify'}</div>
                  <div className="text-[11px] text-white/55">Range</div>
                </div>
                <div>
                  <Gauge className="w-4 h-4 text-[#F5A900] mb-1" />
                  <div className="font-label font-bold text-lg">{product.keySpecs?.maxSpeed ? `${product.keySpecs.maxSpeed} km/h` : 'Verify'}</div>
                  <div className="text-[11px] text-white/55">Top Speed</div>
                </div>
                <div>
                  <Battery className="w-4 h-4 text-[#F5A900] mb-1" />
                  <div className="font-label font-bold text-lg">{product.keySpecs?.batteryType || 'LFP'}</div>
                  <div className="text-[11px] text-white/55">Battery</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-white/55 block">
                    {product.pricing?.priceLabel || 'Starting Price'}
                  </span>
                  <span className="font-label text-2xl font-bold">{formatINR(displayPrice)}</span>
                </div>
                <Link href={`/electric-vehicles/${product.slug}`} className="btn-lime">
                  View Details <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
