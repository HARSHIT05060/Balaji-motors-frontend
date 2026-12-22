'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Battery, Calendar, ChevronLeft, ChevronRight, Leaf, ShieldCheck, Wrench, Zap } from 'lucide-react';

const ICON_MAP = {
  leaf: Leaf,
  shield: ShieldCheck,
  wrench: Wrench,
  zap: Zap,
  calendar: Calendar,
  battery: Battery
};

export default function HeroBannerSection({ banners = [], mode = 'slider' }) {
  const safeBanners = banners.length
    ? banners
    : [
        {
          _id: 'default',
          eyebrow: 'BALAJI EV MOTORS',
          heading: 'Move Into A Smarter Tomorrow.',
          subtitle: 'Discover a smarter way to move with electric mobility designed for everyday life.',
          desktopImage: { url: '/images/hero-scooter.jpg', alt: 'Balaji EV Scooter' },
          mobileImage: { url: '/images/scooter-silver.jpg', alt: 'Balaji EV Scooter' },
          buttonOneText: 'Explore Vehicles',
          buttonOneUrl: '/electric-vehicles',
          buttonTwoText: 'Book A Test Ride',
          buttonTwoUrl: '/book-test-ride',
          badges: [
            { label: 'Quiet Drive', value: 'Zero Emission', icon: 'leaf' },
            { label: 'Smart Access', value: 'Connected Tech', icon: 'shield' },
            { label: 'Easy Charge', value: 'Home Charging', icon: 'zap' }
          ],
          backgroundColor: '#101719'
        }
      ];

  const [index, setIndex] = useState(0);
  const slides = mode === 'single' ? [safeBanners[0]] : safeBanners;
  const active = slides[index] || slides[0];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const bgUrl = active.desktopImage?.url || active.productImage?.url || '/images/hero-scooter.jpg';
  const mobileUrl = active.mobileImage?.url || bgUrl;
  const alignClass =
    active.textAlignment === 'center'
      ? 'text-center items-center mx-auto'
      : active.textAlignment === 'right'
        ? 'text-right items-end ml-auto'
        : 'text-left items-start';

  return (
    <section
      className="relative min-h-[88vh] lg:min-h-[92vh] w-full overflow-hidden flex items-center text-white pt-28 pb-16"
      style={{ backgroundColor: active.backgroundColor || '#101719' }}
    >
      {/* Desktop & Mobile Optimized Backgrounds */}
      <picture className="absolute inset-0 w-full h-full">
        <source media="(max-width: 768px)" srcSet={mobileUrl} />
        <img
          src={bgUrl}
          alt={active.desktopImage?.alt || active.heading}
          className="w-full h-full object-cover object-[72%_center] transition-all duration-700"
        />
      </picture>

      {/* Atmospheric gradient overlay — light on right so scooter shines, rich teal on left for crisp text */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(92deg, rgba(10, 15, 16,0.86) 0%, rgba(16, 23, 25,0.52) 38%, rgba(16, 23, 25,0.08) 72%, rgba(10, 15, 16,0.18) 100%)`
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#101719]/85 to-transparent" />
      <svg viewBox="0 0 1440 84" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-12 sm:h-16 md:h-20 z-10 pointer-events-none" aria-hidden="true">
        <path d="M0,18 C320,82 720,-8 1120,62 C1280,82 1380,68 1440,56 L1440,84 L0,84 Z" fill="#F4F1E9" />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full flex flex-col justify-between min-h-[60vh]">
        <div className={`max-w-2xl flex flex-col ${alignClass} my-auto py-8`}>
          {active.eyebrow && (
            <span className="eyebrow text-[#F5A900] mb-5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F5A900]" />
              {active.eyebrow}
            </span>
          )}
          <h1 className="font-serif-display text-5xl sm:text-6xl lg:text-[67px] font-medium leading-[1.03] tracking-[-0.025em] mb-6 drop-shadow-sm">
            {active.heading}
          </h1>
          {active.subtitle && (
            <p className="text-base sm:text-lg text-white/80 max-w-xl leading-relaxed mb-9">
              {active.subtitle}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3.5">
            {active.buttonOneText && (
              <Link href={active.buttonOneUrl || '/electric-vehicles'} className="btn-lime !py-3.5 !px-7">
                {active.buttonOneText}
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
            {active.buttonTwoText && (
              <Link href={active.buttonTwoUrl || '/book-test-ride'} className="btn-outline-light !py-3.5 !px-7">
                {active.buttonTwoText}
              </Link>
            )}
          </div>
        </div>

        {/* Bottom Glass Feature Pills + Slider Controls */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pt-8">
          {active.badges?.length > 0 && (
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 w-full md:w-auto">
              {active.badges.slice(0, 4).map((b, i) => {
                const Icon = ICON_MAP[b.icon] || Zap;
                return (
                  <div
                    key={i}
                    className="glass-dark rounded-2xl px-4 py-3 flex items-center gap-3 min-w-[155px]"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#F5A900]/15 text-[#F5A900] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="leading-tight">
                      <div className="text-xs font-semibold text-white">{b.value || b.label}</div>
                      <div className="text-[11px] text-white/60">{b.value ? b.label : ''}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {slides.length > 1 && (
            <div className="flex items-center gap-2.5 self-end">
              <button
                type="button"
                onClick={() => setIndex((index - 1 + slides.length) % slides.length)}
                className="w-10 h-10 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 flex items-center justify-center transition"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 px-2">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    className={`h-1.5 rounded-full transition-all ${i === index ? 'w-7 bg-[#F5A900]' : 'w-2 bg-white/35'}`}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setIndex((index + 1) % slides.length)}
                className="w-10 h-10 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 flex items-center justify-center transition"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
