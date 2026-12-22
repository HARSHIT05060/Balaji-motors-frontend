'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';

/**
 * Site-wide motion layer (public pages only):
 *  - Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync
 *    (one scroll system only; disabled for reduced motion; touch keeps native scrolling)
 *  - pauses Lenis whenever something locks body scroll (drawers, modals, loader)
 *  - smooth in-page anchor navigation
 *  - scroll progress indicator
 *  - delegated microinteractions: [data-magnetic] buttons and .spotlight cursor light
 */
export default function MotionShell() {
  const pathname = usePathname();
  const progressRef = useRef(null);
  const lenisRef = useRef(null);

  // First page of the visit: the intro loader only plays if the visit starts on "/".
  useEffect(() => {
    if (window.__bevFirstPath === undefined) window.__bevFirstPath = pathname;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---- Scroll progress (cheap: transform only)
    const bar = progressRef.current;
    const setBar = bar ? gsap.quickSetter(bar, 'scaleX') : null;
    const updateBar = () => {
      if (!setBar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setBar(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };

    let lenis = null;
    let tick = null;
    if (!reduce) {
      lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 3.2), smoothWheel: true, anchors: false });
      lenisRef.current = lenis;
      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      lenis.on('scroll', updateBar);
      tick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    window.addEventListener('scroll', updateBar, { passive: true });
    updateBar();

    // ---- Pause smooth scroll whenever body/html scroll is locked
    const syncLock = () => {
      if (!lenis) return;
      const locked =
        document.body.style.overflow === 'hidden' ||
        document.documentElement.classList.contains('bev-loading');
      if (locked) lenis.stop();
      else lenis.start();
    };
    const mo = new MutationObserver(syncLock);
    mo.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    syncLock();

    // ---- Smooth anchors
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"], a[href^="/#"]');
      if (!a) return;
      const hash = a.getAttribute('href').replace(/^\//, '');
      if (hash.length < 2 || (a.getAttribute('href').startsWith('/#') && window.location.pathname !== '/')) return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -80, duration: 1.4 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', hash);
    };
    document.addEventListener('click', onClick);

    // ---- Microinteractions (fine pointers only)
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let magnetEl = null;
    const onMove = (e) => {
      const spot = e.target.closest?.('.spotlight, .spotlight-border');
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
        spot.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
      if (reduce) return;
      const mag = e.target.closest?.('[data-magnetic]');
      if (magnetEl && magnetEl !== mag) {
        gsap.to(magnetEl, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)' });
        magnetEl = null;
      }
      if (mag) {
        magnetEl = mag;
        const r = mag.getBoundingClientRect();
        const strength = parseFloat(mag.dataset.magnetic) || 0.28;
        gsap.to(mag, {
          x: (e.clientX - (r.left + r.width / 2)) * strength,
          y: (e.clientY - (r.top + r.height / 2)) * strength,
          duration: 0.4,
          ease: 'power3.out'
        });
      }
    };
    if (fine) document.addEventListener('pointermove', onMove, { passive: true });

    document.documentElement.classList.add('bev-motion-ready');

    return () => {
      mo.disconnect();
      document.removeEventListener('click', onClick);
      document.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', updateBar);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisRef.current = null;
      window.__lenis = null;
    };
  }, []);

  // Route change: start at top and recalculate triggers once new content is laid out.
  const firstRoute = useRef(true);
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    if (!window.location.hash) lenisRef.current?.scrollTo(0, { immediate: true });
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return <div ref={progressRef} className="scroll-progress" aria-hidden="true" />;
}
