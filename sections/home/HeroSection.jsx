'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, BatteryCharging, Gauge, MapPin, PlugZap, Route } from 'lucide-react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import { onIntroReveal } from '@/lib/intro';
import { energyAt } from './homeUtils';
import { batteryText, chargeText, hasPrice, mainImage, priceText, rangeText, speedText } from '@/utils/product';
import TunwalMark from '@/components/TunwalMark';
import { DISTRIBUTOR_LINE, SHOWROOM_MAPS_URL } from '@/lib/brand';
import Picture, { pictureSources, uploadAt } from '@/components/Picture';

// Banner photo as AVIF / WebP copies at the screen's size, when it has them (see Picture).
const heroSources = (url, media) => {
  const s = pictureSources(url);
  if (s) {
    return (
      <>
        <source media={media} type="image/avif" srcSet={s.avif} sizes="100vw" />
        <source media={media} type="image/webp" srcSet={s.webp} sizes="100vw" />
      </>
    );
  }
  return media ? <source media={media} srcSet={uploadAt(url, 1600)} /> : null;
};

const DEFAULT_BANNER = {
  eyebrow: DISTRIBUTOR_LINE,
  heading: 'The Future Moves Electric.',
  subtitle: 'The full Tunwal range of electric scooters and three-wheelers — with test rides, honest advice and service under one roof.',
  buttonOneText: 'Explore Vehicles',
  buttonOneUrl: '/electric-vehicles',
  buttonTwoText: 'Visit Showroom',
  buttonTwoUrl: SHOWROOM_MAPS_URL
};

const EXTERNAL = /^https?:\/\//i;
// the distributor line is already shown beside the Tunwal badge, so don't repeat it
const REPEATS_BADGE = /tunwal.*(distributor|dealer)|(distributor|dealer).*tunwal/i;
const PLACE = /showroom|visit|map|direction|locat/i;

const CHIP_POS = ['lg:top-[24%] lg:right-[38%]', 'lg:top-[34%] lg:right-[3%]', 'lg:bottom-[30%] lg:right-[40%]', 'lg:bottom-[22%] lg:right-[6%]'];
const ROTATE_MS = 6500;

/**
 * Homepage hero. With no banner photograph set in Admin, the featured Tunwal models'
 * studio shots are staged in a lit scene; with one, the photograph is used full-bleed.
 */
export default function HeroSection({ banner, products = [] }) {
  const root = useRef(null);
  const stage = useRef(null);
  const copy = useRef(null);

  const b = { ...DEFAULT_BANNER, ...(banner || {}) };
  // studio style stages the featured models; photo style (or no models to show) uses the image
  const [photoFailed, setPhotoFailed] = useState(false);
  const photoRef = useRef(null);
  const wanted = b.heroStyle !== 'studio' || !(products || []).length ? b.desktopImage?.url || b.mobileImage?.url || '' : '';
  // a photo that can't be loaded gives way to the featured models rather than an empty hero
  const photo = photoFailed && (products || []).length ? '' : wanted;
  useEffect(() => {
    // it may have failed before React attached onError
    if (photoRef.current?.complete && !photoRef.current.naturalWidth) setPhotoFailed(true);
  }, []);
  const models = products.filter((p) => mainImage(p)).slice(0, 4);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const product = models[idx];

  const chips = product
    ? [
        { icon: Route, label: 'Range (claimed)', value: rangeText(product) },
        { icon: Gauge, label: 'Top speed', value: speedText(product) },
        { icon: BatteryCharging, label: 'Battery', value: batteryText(product, true) },
        { icon: PlugZap, label: 'Full charge', value: chargeText(product) }
      ].filter((c) => c.value)
    : [];

  const words = String(b.heading || '').trim().split(/\s+/);

  // Phones: the vehicle fills the space between the header and the text block, whatever
  // the screen height or however the copy wraps (offsetTop ignores GSAP transforms).
  useEffect(() => {
    const el = stage.current, text = copy.current;
    if (!el || !text) return;
    const fit = () => {
      if (window.innerWidth >= 1024) { el.style.height = ''; return; }
      const textTop = text.offsetTop + (text.offsetParent?.offsetTop || 0);
      el.style.height = `${Math.max(110, textTop - el.offsetTop - 14)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(text); ro.observe(root.current);
    return () => ro.disconnect();
  }, [photo]);

  // rotate through the featured models
  useEffect(() => {
    if (photo || models.length < 2 || paused) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => setIdx((i) => (i + 1) % models.length), ROTATE_MS);
    return () => clearTimeout(t);
  }, [idx, paused, photo, models.length]);

  // model change (or the models standing in for a failed photo): the vehicle drives in, the chips refresh
  useGSAP(
    () => {
      if (!root.current.dataset.started || !window.matchMedia(MOTION_OK).matches) return;
      const q = gsap.utils.selector(root);
      gsap.fromTo(q('.hero-vehicle'), { xPercent: 8, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out' });
      gsap.fromTo(q('.hero-ghost'), { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 1.2, ease: 'expo.out' });
      gsap.fromTo(q('.hero-chip'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: 'power2.out', delay: 0.2 });
      if (photoFailed) gsap.set(q('.hero-foot'), { autoAlpha: 1 });
    },
    { dependencies: [idx, photoFailed], scope: root }
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const full = window.__bevIntro === 'playing'; // the loader is about to hand over
        const scene = q('.hero-scene');
        if (full) gsap.set(scene, { scale: 1.05 });

        const show = (tl, targets, from, to, pos) =>
          q(targets).length && tl.fromTo(q(targets), { autoAlpha: 0, ...from }, { autoAlpha: 1, ...to }, pos);

        const off = onIntroReveal(() => {
          root.current.dataset.started = '1';
          const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.1 } });
          let t = 0;
          if (full) {
            tl.to(scene, { scale: 1, duration: 1.8, ease: 'power3.out' }, 0);
            const header = document.querySelector('[data-site-header]');
            if (header) tl.from(header, { yPercent: -110, duration: 0.9, ease: 'expo.out', clearProps: 'transform' }, 0.35);
            t = 0.3;
          } else {
            tl.fromTo(scene, { scale: 1.08 }, { scale: 1, duration: 2, ease: 'expo.out' }, 0);
          }
          show(tl, '.hero-vehicle', { xPercent: 6 }, { xPercent: 0, duration: 1.4 }, t);
          show(tl, '.hero-eyebrow', { y: 16 }, { y: 0 }, t);
          q('.hero-word').length &&
            tl.fromTo(q('.hero-char'), { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.022 }, t + 0.05)
              .set(q('.hero-title'), { autoAlpha: 1 }, t);
          show(tl, '.hero-sub', { y: 24 }, { y: 0 }, t + 0.45);
          show(tl, '.hero-cta', { y: 24 }, { y: 0, stagger: 0.1 }, t + 0.55);
          show(tl, '.hero-chip', { y: 18, scale: 0.92 }, { y: 0, scale: 1, stagger: 0.1 }, t + 0.7);
          show(tl, '.hero-foot', { y: 14 }, { y: 0, stagger: 0.08 }, t + 0.85);
        });

        gsap.to(q('.hero-scene'), { yPercent: 10, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to(q('.hero-content'), { yPercent: -18, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: '30% top', end: 'bottom top', scrub: true } });
        gsap.to(q('.hero-chips'), { yPercent: -30, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
        return off;
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      className="relative h-[100svh] min-h-[660px] max-h-[1100px] w-full overflow-hidden bg-[#070B0C] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* scene */}
      <div className="hero-scene absolute inset-0 will-change-transform">
        {photo ? (
          <>
            <picture>
              {heroSources(b.mobileImage?.url || photo, '(max-width: 1023px)')}
              {heroSources(photo)}
              <img ref={photoRef} onError={() => setPhotoFailed(true)} src={photo} alt={b.desktopImage?.alt || ''} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover object-[64%_center]" />
            </picture>
            <div className="absolute inset-0 bg-[linear-gradient(95deg,rgba(7,11,12,0.94)_0%,rgba(7,11,12,0.7)_32%,rgba(7,11,12,0)_54%)] max-lg:bg-[linear-gradient(180deg,rgba(7,11,12,0.5)_0%,rgba(7,11,12,0.08)_18%,rgba(7,11,12,0.25)_32%,rgba(7,11,12,0.88)_52%,rgba(7,11,12,0.95)_100%)]" />
          </>
        ) : (
          <>
            {/* studio light, floor and horizon */}
            <div className="absolute inset-0 bg-[radial-gradient(55%_65%_at_72%_42%,#1B2A27_0%,#0C1315_45%,#070B0C_80%)] max-md:bg-[radial-gradient(90%_45%_at_50%_30%,#1B2A27_0%,#0C1315_55%,#070B0C_85%)]" />
            <div aria-hidden="true" className="absolute left-[44%] right-0 top-0 h-[70%] bg-[conic-gradient(from_180deg_at_72%_0%,transparent_44%,rgba(255,244,220,0.07)_50%,transparent_56%)] max-md:hidden" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(180deg,#0A1012_0%,#070B0C_100%)] max-md:h-[40%]" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-[34%] h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent max-md:bottom-[40%]" />
            <div aria-hidden="true" className="absolute right-[6%] bottom-[24%] w-[46%] h-[18%] rounded-[50%] bg-[#087B45]/25 blur-[80px] max-md:inset-x-[10%] max-md:w-auto max-md:bottom-[52%]" />
            <div aria-hidden="true" className="absolute -left-24 top-1/3 w-[36vw] h-[36vw] rounded-full bg-[#D71920]/[0.07] blur-[120px]" />
          </>
        )}
      </div>

      {/* vehicle */}
      {!photo && product && (
        <div ref={stage} className="absolute inset-x-0 top-[calc(72px+var(--bev-bar))] h-[38%] lg:inset-x-auto lg:right-[1%] lg:top-auto lg:bottom-[20%] lg:w-[56%] lg:h-[66%] md:px-[8%] lg:px-0 pointer-events-none">
          <p aria-hidden="true" className="hero-ghost absolute right-0 lg:right-[4%] top-0 lg:-top-[6%] display-x text-[22vw] lg:text-[11vw] leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.08)] whitespace-nowrap select-none">
            {product.name.split(' ')[0]}
          </p>
          <Picture
            key={product.slug}
            src={mainImage(product)}
            alt={`Tunwal ${product.name}`}
            fetchPriority={idx === 0 ? 'high' : undefined}
            sizes="(min-width: 1024px) 56vw, 92vw"
            data-hero-anim
            className="hero-vehicle absolute inset-0 w-full h-full object-contain object-bottom drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)]"
          />
          <div aria-hidden="true" className="absolute left-1/2 -translate-x-1/2 -bottom-[2%] w-[58%] h-[7%] rounded-[50%] bg-black/80 blur-xl" />
        </div>
      )}

      {/* content */}
      <div className="hero-content relative z-10 h-full max-w-[1400px] mx-auto px-5 sm:px-8 flex flex-col justify-end lg:justify-center pb-36 md:pb-44 lg:pb-16 pt-[calc(6rem+var(--bev-bar))]">
        <div ref={copy} className="max-w-[min(980px,92vw)] md:max-w-[560px] lg:max-w-[46%]">
          {/* Tunwal first: the brand customers know, then the banner's own line if it says something else */}
          <div data-hero-anim className="hero-eyebrow mb-4 sm:mb-7">
            <TunwalMark size="lg" />
            {b.eyebrow && !REPEATS_BADGE.test(b.eyebrow) && (
              <p className="eyebrow !flex text-white/75 mt-4">
                <span className="tri-stripe"><i /><i /><i /></span>
                {b.eyebrow}
              </p>
            )}
          </div>
          <h1 data-hero-anim aria-label={b.heading} className="hero-title display-x text-[clamp(2.1rem,min(4.2vw,8vh),4.75rem)] leading-[0.95] mb-6 sm:mb-7 [text-shadow:0_2px_30px_rgba(0,0,0,0.35)]">
            {words.map((w, wi) => (
              <span key={wi} aria-hidden="true" className="hero-word inline-block whitespace-nowrap overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
                {w.split('').map((c, ci) => (
                  <span key={ci} className="hero-char inline-block" style={wi === words.length - 1 ? { color: energyAt(ci / Math.max(1, w.length - 1)) } : undefined}>{c}</span>
                ))}
                {wi < words.length - 1 && '\u00A0'}
              </span>
            ))}
          </h1>
          {b.subtitle && (
            <p data-hero-anim className="hero-sub max-sm:[@media(max-height:780px)]:hidden text-[15px] sm:text-[1.0625rem] text-white/70 max-w-md leading-relaxed mb-8">{b.subtitle}</p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            {b.buttonOneText && (
              <Link data-hero-anim data-magnetic href={b.buttonOneUrl || '/electric-vehicles'} className="hero-cta btn-lime !py-3.5 !px-6">
                {b.buttonOneText} <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
            {b.buttonTwoText && (EXTERNAL.test(b.buttonTwoUrl || '') ? (
              <a data-hero-anim data-magnetic href={b.buttonTwoUrl} target="_blank" rel="noopener noreferrer" className="hero-cta btn-outline-light !py-3.5 !px-6">
                {PLACE.test(b.buttonTwoText) && <MapPin className="w-4 h-4 text-[#F5A900]" aria-hidden="true" />}
                {b.buttonTwoText}
              </a>
            ) : (
              <Link data-hero-anim data-magnetic href={b.buttonTwoUrl || '/book-test-ride'} className="hero-cta btn-outline-light !py-3.5 !px-6">
                {PLACE.test(b.buttonTwoText) && <MapPin className="w-4 h-4 text-[#F5A900]" aria-hidden="true" />}
                {b.buttonTwoText}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* spec chips for the model on stage (desktop floats; mobile scrolls) */}
      {chips.length > 0 && !photo && (
        <div className="hero-chips absolute z-10 inset-x-0 bottom-[4.5rem] md:bottom-24 lg:inset-0 pointer-events-none" aria-live="polite">
          <div className="flex lg:block gap-2 overflow-x-auto h-scroller px-5 sm:px-8 lg:px-0 pointer-events-auto lg:pointer-events-none">
            {chips.map((c, i) => {
              const Icon = c.icon;
              return (
                <div key={`${product.slug}-${c.label}`} data-hero-anim className={`hero-chip shrink-0 lg:absolute ${CHIP_POS[i]}`}>
                  <div className="rounded-2xl pl-2.5 pr-4 py-2 flex items-center gap-3 bg-[#0A0F10]/65 border border-white/12 backdrop-blur-md">
                    <span className="w-8 h-8 rounded-xl bg-[#F5A900]/15 text-[#F5A900] flex items-center justify-center"><Icon className="w-4 h-4" /></span>
                    <span className="leading-tight">
                      <span className="block text-[10px] uppercase tracking-[0.16em] text-white/50 font-label">{c.label}</span>
                      <span className="block text-[13px] font-bold font-label whitespace-nowrap">{c.value}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* footer bar: scroll cue · model switcher */}
      <div className="absolute z-10 bottom-0 inset-x-0">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pb-5 sm:pb-8 flex items-end justify-between gap-6 text-[11px] font-label uppercase tracking-[0.2em]">
          <a data-hero-anim href="#ev-range" className="hero-foot group hidden [@media(min-height:720px)]:md:inline-flex items-center gap-3 text-white/55 hover:text-white transition">
            <span className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center"><ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition" /></span>
            Scroll to explore
          </a>
          {product && !photo && (
            <div data-hero-anim className="hero-foot ml-auto flex items-center gap-4 sm:gap-5 w-full md:w-auto justify-between md:justify-end">
              <Link href={`/electric-vehicles/${product.slug}`} className="group flex items-center gap-2 text-white/60 hover:text-white transition normal-case tracking-normal text-[13px] font-sans">
                <span>
                  <span className="font-semibold text-white">Tunwal {product.name}</span>
                  {hasPrice(product) && <span className="text-white/45"> · from {priceText(product)}</span>}
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#F5A900] transition-transform group-hover:rotate-45" />
              </Link>
              {models.length > 1 && (
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured models">
                  {models.map((m, i) => (
                    <button
                      key={m.slug}
                      type="button"
                      role="tab"
                      aria-selected={i === idx}
                      aria-label={`Show Tunwal ${m.name}`}
                      onClick={() => setIdx(i)}
                      className="relative h-6 flex items-center"
                    >
                      <span className={`block h-[3px] rounded-full transition-all duration-500 ${i === idx ? 'w-8 bg-[#F5A900]' : 'w-3 bg-white/25 hover:bg-white/50'}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
