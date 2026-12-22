'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Battery, Gauge, Leaf, Lock, ShieldCheck, Wrench, Zap } from 'lucide-react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import ScooterArt from '@/components/intro/ScooterArt';
import { isCutout } from '@/utils/product';

const ICONS = { battery: Battery, zap: Zap, gauge: Gauge, wrench: Wrench, leaf: Leaf, lock: Lock, shield: ShieldCheck };
const IMAGES = ['/assets/products/lithino-pro/lithino-pro-side.webp', '/assets/lifestyle/tunwal-rider-home.webp', '/assets/products/alfa-pro/alfa-pro-side.webp', '/assets/products/storm-xl/storm-xl-handlebar.webp'];

const FALLBACK = [
  { heading: 'Advanced Battery Guidance', description: 'Understand chemistry, capacity and care so your battery lasts longer.', icon: 'battery' },
  { heading: 'Smart Home Charging', description: 'Simple charging at home or work, with advice on safe set-ups.', icon: 'zap' },
  { heading: 'Efficient Electric Motors', description: 'Quiet, instant pick-up with far fewer moving parts to maintain.', icon: 'gauge' },
  { heading: 'Simple Maintenance', description: 'No oil changes or clutch wear — just routine checks by our team.', icon: 'wrench' }
];

export default function TechnologySection({ section = {}, features = [] }) {
  const root = useRef(null);
  const track = useRef(null);
  const items = (features.filter((f) => f.group === 'technology' && f.isActive !== false).length
    ? features.filter((f) => f.group === 'technology' && f.isActive !== false)
    : FALLBACK
  ).slice(0, 6);

  // never show the same photo twice in the rail
  const used = new Set();
  const imageFor = (f, i) => {
    const pick = [f.image?.url, ...IMAGES.slice(i), ...IMAGES].find((u) => u && !used.has(u)) || IMAGES[i % IMAGES.length];
    used.add(pick);
    return pick;
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);

      mm.add(MOTION_OK, () => {
        const lines = q('.tech-art .sc-trace, .tech-art .sc-wheel, .tech-art .sc-detail, .tech-art .sc-led, .tech-art .sc-tail');
        gsap.set(lines, { strokeDasharray: '1 1', strokeDashoffset: 1 });
        gsap.set(q('.tech-art .sc-spokes-r, .tech-art .sc-spokes-f'), { opacity: 1 });
        return () => gsap.set(lines, { clearProps: 'strokeDasharray,strokeDashoffset' });
      });

      // Desktop: pin and translate the rail horizontally with vertical scroll
      mm.add(`(min-width: 1024px) and ${MOTION_OK}`, () => {
        const el = track.current;
        const distance = () => el.scrollWidth - window.innerWidth;
        gsap.set(el, { overflow: 'visible' });
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1
          }
        });
        gsap.to(q('.tech-art .sc-trace, .tech-art .sc-wheel, .tech-art .sc-detail, .tech-art .sc-led, .tech-art .sc-tail'), {
          strokeDashoffset: 0,
          ease: 'none',
          stagger: 0.02,
          scrollTrigger: { trigger: root.current, start: 'top 70%', end: () => `+=${window.innerHeight * 0.9}`, scrub: true }
        });
        q('.tech-img').forEach((img) => {
          gsap.fromTo(img, { xPercent: -8, scale: 1.15 }, { xPercent: 8, scale: 1.15, ease: 'none', scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
        });
        q('.tech-card-body').forEach((b) => {
          gsap.from(b.children, { y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.8, scrollTrigger: { trigger: b, containerAnimation: tween, start: 'left 85%' } });
        });
      });

      // Touch / small screens: draw the line art when it enters
      mm.add(`(max-width: 1023px) and ${MOTION_OK}`, () => {
        gsap.to(q('.tech-art .sc-trace, .tech-art .sc-wheel, .tech-art .sc-detail, .tech-art .sc-led, .tech-art .sc-tail'), {
          strokeDashoffset: 0, duration: 2.2, stagger: 0.03, ease: 'power2.inOut',
          scrollTrigger: { trigger: root.current, start: 'top 70%', once: true }
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} id="technology" className="relative bg-[#0A0F10] text-white overflow-hidden grain">
      <div aria-hidden="true" className="absolute left-1/3 top-0 w-[50vw] h-[50vw] rounded-full bg-[#087B45]/[0.12] blur-[140px] pointer-events-none" />

      <div className="relative z-[2] lg:h-screen flex flex-col justify-center py-20 lg:py-0">
        <div ref={track} className="flex gap-5 sm:gap-6 px-5 sm:px-8 lg:px-[6vw] overflow-x-auto h-scroller lg:items-center will-change-transform">
          {/* intro panel */}
          <div className="shrink-0 w-[88vw] sm:w-[70vw] lg:w-[46vw] flex flex-col justify-center lg:pr-[4vw]">
            <p className="eyebrow text-[#F5A900] mb-6">
              <span className="tri-stripe"><i /><i /><i /></span>
              {section.eyebrow || 'Technology & innovation'}
            </p>
            <h2 className="display-x text-[clamp(1.95rem,3.65vw,3.56rem)] mb-6">
              {section.heading || 'Engineered around the rider.'}
            </h2>
            <p className="text-white/65 text-[14px] leading-relaxed max-w-md mb-8">
              {section.subtitle || 'What the Tunwal range is built on — and what it means for your daily ride. Our team walks you through every model before you choose.'}
            </p>
            <div className="tech-art w-full max-w-[400px] opacity-90">
              <ScooterArt idPrefix="tech" className="w-full h-auto" />
            </div>
            <p className="hidden lg:flex items-center gap-3 mt-4 font-label text-[11px] uppercase tracking-[0.22em] text-white/40">
              Keep scrolling <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          {items.map((f, i) => {
            const Icon = ICONS[f.icon] || Zap;
            return (
              <article
                key={f._id || f.heading}
                className="group spotlight spotlight-border shrink-0 w-[82vw] sm:w-[56vw] lg:w-[30vw] h-[68vh] min-h-[460px] max-h-[640px] rounded-[30px] overflow-hidden bg-[#121A1C] border border-white/[0.08] flex flex-col"
              >
                <div className="relative h-[52%] overflow-hidden">
                  {(() => {
                    const src = imageFor(f, i);
                    return isCutout(src) ? (
                      <div className="absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_45%,#22302D_0%,#121A1C_75%)]">
                        <img src={src} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-contain p-[8%] pb-[14%]" />
                      </div>
                    ) : (
                      <img src={src} alt="" loading="lazy" className="tech-img absolute inset-0 w-full h-full object-cover" />
                    );
                  })()}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121A1C] via-[#121A1C]/20 to-transparent" />
                  <span className="absolute top-5 left-5 font-label text-[11px] tracking-[0.22em] text-white/70">0{i + 1}</span>
                </div>
                <div className="tech-card-body relative z-[1] flex-1 flex flex-col justify-between p-6 sm:p-8">
                  <div>
                    <span className="w-12 h-12 rounded-2xl bg-[#F5A900]/12 text-[#F5A900] border border-[#F5A900]/25 flex items-center justify-center mb-5 transition-transform duration-500 group-hover:rotate-12">
                      <Icon className="w-5 h-5" />
                    </span>
                    <h3 className="display-wide text-2xl sm:text-[25px] leading-tight mb-3">{f.heading}</h3>
                    <p className="text-sm text-white/60 leading-relaxed">{f.description}</p>
                  </div>
                  <Link href="/technology" className="inline-flex items-center gap-2 text-[13px] font-label font-bold text-[#F5A900] mt-5 hover:gap-3 transition-all">
                    Learn more <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}

          {/* closing panel */}
          <div className="shrink-0 w-[82vw] sm:w-[56vw] lg:w-[30vw] h-[68vh] min-h-[460px] max-h-[640px] rounded-[30px] bg-[#F5A900] text-[#101719] p-8 flex flex-col justify-between">
            <p className="font-label text-[11px] tracking-[0.22em] uppercase">Go deeper</p>
            <div>
              <h3 className="display-x text-4xl sm:text-5xl mb-6">See the tech up close.</h3>
              <p className="text-sm text-[#101719]/75 mb-8 max-w-xs">Our advisors will walk you through batteries, charging and riding modes on the showroom floor.</p>
              <Link data-magnetic href="/technology" className="btn-forest !py-3.5 !px-6">
                Explore Technology <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div aria-hidden="true" className="shrink-0 w-1 lg:w-[4vw]" />
        </div>
      </div>
    </section>
  );
}
