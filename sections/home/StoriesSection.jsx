'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Star } from 'lucide-react';
import { gsap, useGSAP } from '@/lib/gsap';
import { useReveal } from '@/components/motion/useReveal';
import Picture from '@/components/Picture';

export default function StoriesSection({ section = {}, testimonials = [] }) {
  const root = useRef(null);
  const quoteRef = useRef(null);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  useReveal(root, [testimonials.length]);

  const items = testimonials.slice(0, 8);
  const t = items[idx];
  const go = (d) => setIdx((i) => (i + d + items.length) % items.length);

  // gentle auto-advance; pauses on hover/focus and for reduced motion
  useEffect(() => {
    if (items.length < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => go(1), 8000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, paused, items.length]);

  useGSAP(
    () => {
      if (!quoteRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(quoteRef.current.children, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.08, ease: 'expo.out' });
    },
    { dependencies: [idx], scope: root }
  );

  if (!t) return null;

  return (
    <section
      ref={root}
      id="stories"
      className="relative bg-[#EAE5D8] text-[#101719] py-24 sm:py-32"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <p data-reveal="up" className="eyebrow text-[#087B45] mb-5">{section.eyebrow || 'Customer stories'}</p>
            <h2 data-split className="display-x text-[clamp(1.95rem,4.12vw,3.72rem)]">{section.heading || 'Stories from our riders.'}</h2>
          </div>
          <Link href="/testimonials" className="btn-outline-dark self-start md:self-auto">
            All stories <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div data-reveal="up" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* visual */}
          <div className="lg:col-span-4 relative rounded-[28px] overflow-hidden bg-[#101719] min-h-[300px] lg:min-h-[460px]">
            <Picture
              key={t._id || idx}
              src={t.photo?.url || t.deliveryPhoto?.url || '/assets/lifestyle/tunwal-riders-country-road.webp'}
              alt={t.photo?.url ? t.customerName : 'Riders on Tunwal electric scooters'}
              loading="lazy"
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="absolute inset-0 w-full h-full object-cover animate-[fadeIn_.8s_ease]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/85 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 text-white">
              <p className="display-x text-6xl text-[#F5A900] leading-none">“</p>
              <p className="font-label text-[11px] uppercase tracking-[0.2em] text-white/70 mt-2">{t.vehicleModel || 'Balaji EV rider'}</p>
            </div>
          </div>

          {/* quote */}
          <div className="lg:col-span-8 flex flex-col justify-between rounded-[28px] bg-white/70 border border-[#101719]/[0.08] p-7 sm:p-12" aria-live="polite">
            <div ref={quoteRef}>
              <div className="flex items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-1 text-[#F5A900]" aria-label={`${t.rating || 5} out of 5 stars`}>
                  {Array.from({ length: t.rating || 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                {t.isDemoData && (
                  <span className="text-[10px] font-label font-bold uppercase tracking-[0.14em] px-3 py-1 rounded-full bg-[#101719]/[0.07] text-[#5E6466]">
                    Demo placeholder
                  </span>
                )}
              </div>
              <blockquote className="display-wide text-2xl sm:text-3xl lg:text-[35px] leading-[1.18] tracking-[-0.02em]">
                {t.review}
              </blockquote>
              <div className="flex items-center gap-4 mt-10">
                {t.photo?.url ? (
                  <Picture sizes="48px" src={t.photo.url} alt="" className="w-12 h-12 rounded-full object-cover" />
                ) : (
                  <span className="w-12 h-12 rounded-full bg-[#101719] text-[#F5A900] font-label font-bold flex items-center justify-center">{(t.customerName || 'C').charAt(0)}</span>
                )}
                <div>
                  <p className="font-bold text-[14px]">{t.customerName}</p>
                  <p className="text-sm text-[#5E6466]">{[t.vehicleModel, t.location].filter(Boolean).join(' · ')}</p>
                </div>
              </div>
            </div>

            {items.length > 1 && (
              <div className="flex items-center justify-between gap-6 mt-10 pt-6 border-t border-[#101719]/[0.08]">
                <div className="flex items-center gap-2 flex-1 max-w-xs">
                  {items.map((_, i) => (
                    <button key={i} onClick={() => setIdx(i)} aria-label={`Show story ${i + 1}`} className="relative flex-1 h-1 rounded-full bg-[#101719]/10 overflow-hidden">
                      <span className={`absolute inset-0 rounded-full bg-[#101719] origin-left transition-transform duration-500 ${i === idx ? 'scale-x-100' : 'scale-x-0'}`} />
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => go(-1)} aria-label="Previous story" className="w-12 h-12 rounded-full border border-[#101719]/15 hover:bg-[#101719] hover:text-white flex items-center justify-center transition">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button onClick={() => go(1)} aria-label="Next story" className="w-12 h-12 rounded-full bg-[#101719] text-white hover:bg-[#F5A900] hover:text-[#101719] flex items-center justify-center transition">
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
