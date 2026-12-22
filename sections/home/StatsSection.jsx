'use client';
import { useRef } from 'react';
import { useReveal } from '@/components/motion/useReveal';

const LINES = ['Electric Vehicles', 'Batteries', 'Service', 'Auto Solutions'];

/**
 * Brand statistics. Uses client-supplied figures from CMS settings.stats
 * ([{ value, suffix, label }]) when present; otherwise only counts that are
 * true by construction — derived from the live inventory in the CMS.
 * No invented customer counts or years in business.
 */
export default function StatsSection({ settings = {}, vehicles = [], categories = [] }) {
  const root = useRef(null);
  useReveal(root);

  const speeds = vehicles.map((p) => p.keySpecs?.maxSpeed).filter(Boolean);
  const ranges = vehicles.map((p) => p.keySpecs?.rangeKm).filter(Boolean);
  const derived = [
    { value: vehicles.length, label: 'Tunwal models in our range' },
    { value: categories.length, label: 'Vehicle categories' },
    { value: speeds.length ? Math.max(...speeds) : 0, suffix: ' km/h', label: 'Top speed — no licence or registration needed' },
    { value: ranges.length ? Math.max(...ranges) : 0, suffix: ' km', label: 'Longest claimed range per charge' }
  ].filter((s) => s.value > 0);

  const stats = Array.isArray(settings.stats) && settings.stats.length ? settings.stats : derived;

  return (
    <section ref={root} aria-label="Balaji EV Motors at a glance" className="relative bg-[#0A0F10] text-white pt-10 pb-28 sm:pb-36 overflow-hidden">
      {/* business lines ticker */}
      <div className="relative border-y border-white/[0.07] py-6 sm:py-8 overflow-hidden" aria-hidden="true">
        <div className="marquee">
          {[0, 1].map((k) => (
            <div key={k} className="flex items-center shrink-0">
              {[...LINES, ...LINES].map((l, i) => (
                <span key={`${k}-${i}`} className="flex items-center">
                  <span
                    className={`display-x text-[clamp(1.86rem,4.36vw,3.87rem)] px-8 sm:px-12 whitespace-nowrap ${i % 2 ? 'text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.35)]' : 'text-white/90'}`}
                  >
                    {l}
                  </span>
                  <span className="tri-stripe rotate-[-20deg]"><i /><i /><i /></span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4">
          <p data-reveal="up" className="eyebrow text-[#F5A900] mb-5">At a glance</p>
          <h2 data-split className="display-wide text-3xl sm:text-4xl lg:text-[39px] leading-[1.05]">
            The whole Tunwal range, under one roof.
          </h2>
        </div>
        <dl data-stagger className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/[0.07] rounded-[28px] overflow-hidden border border-white/[0.07]">
          {stats.map((s) => (
            <div key={s.label} className="spotlight bg-[#0A0F10] p-6 sm:p-8 flex flex-col justify-between min-h-[170px] sm:min-h-[210px]">
              <dt className="text-xs sm:text-sm text-white/55 leading-snug max-w-[16ch] order-2 relative z-[1]">{s.label}</dt>
              <dd className="display-x text-5xl sm:text-6xl text-white order-1 relative z-[1]">
                <span data-count={s.value}>{s.value}</span>
                {s.suffix && <span className="text-[#F5A900] text-xl sm:text-2xl ml-1 normal-case">{s.suffix.trim()}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
