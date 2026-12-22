'use client';
import { gsap, SplitText, useGSAP, MOTION_OK } from '@/lib/gsap';

/**
 * Declarative scroll motion for a section. Mark elements inside `scope`:
 *   data-split            heading → words rise out of a mask, staggered
 *   data-reveal="up"      fade + rise          (data-delay="0.1")
 *   data-reveal="clip"    image wipes up from a mask, inner <img> settles from zoom
 *   data-reveal="circle"  circular mask opens from the centre
 *   data-reveal="diag"    diagonal mask wipe
 *   data-stagger          direct children fade-rise in sequence
 *   data-parallax="12"    yPercent drift while in view (scrubbed; negative = opposite)
 *   data-count="128"      number counts up when visible (data-decimals)
 * Everything is skipped for reduced motion — content is simply visible.
 */
export function useReveal(scope, deps = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const root = scope.current;
        if (!root) return;
        const q = (sel) => Array.from(root.querySelectorAll(sel));
        const st = (el, extra = {}) => ({ trigger: el, start: 'top 86%', once: true, ...extra });

        q('[data-split]').forEach((el) => {
          SplitText.create(el, {
            type: 'words,lines',
            mask: 'lines',
            autoSplit: true,
            linesClass: 'split-line',
            onSplit: (self) =>
              gsap.from(self.words, {
                yPercent: 110,
                rotate: 4,
                duration: 1.1,
                ease: 'expo.out',
                stagger: 0.06,
                scrollTrigger: st(el)
              })
          });
        });

        q('[data-reveal="up"]').forEach((el) => {
          gsap.from(el, { y: 36, autoAlpha: 0, duration: 1, delay: parseFloat(el.dataset.delay) || 0, scrollTrigger: st(el) });
        });

        q('[data-reveal="clip"]').forEach((el) => {
          const img = el.querySelector('img');
          const tl = gsap.timeline({ scrollTrigger: st(el, { start: 'top 90%' }), delay: parseFloat(el.dataset.delay) || 0 });
          tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' });
          if (img) tl.from(img, { scale: 1.3, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, 0.1);
        });

        q('[data-reveal="circle"]').forEach((el) => {
          const img = el.querySelector('img');
          gsap.fromTo(
            el,
            { clipPath: 'circle(12% at 50% 50%)' },
            { clipPath: 'circle(75% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'center 50%', scrub: 0.6 } }
          );
          if (img) gsap.fromTo(img, { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 30%', scrub: 0.6 } });
        });

        q('[data-reveal="diag"]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)' },
            { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath', delay: parseFloat(el.dataset.delay) || 0, scrollTrigger: st(el, { start: 'top 88%' }) }
          );
        });

        q('[data-stagger]').forEach((el) => {
          gsap.from(el.children, { y: 40, autoAlpha: 0, duration: 0.95, stagger: 0.09, clearProps: 'transform', scrollTrigger: st(el) });
        });

        q('[data-parallax]').forEach((el) => {
          const amt = parseFloat(el.dataset.parallax) || 10;
          gsap.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true } });
        });

        q('[data-count]').forEach((el) => {
          const end = parseFloat(el.dataset.count) || 0;
          const dec = parseInt(el.dataset.decimals || '0', 10);
          const obj = { v: 0 };
          el.textContent = (0).toFixed(dec);
          gsap.to(obj, {
            v: end,
            duration: 1.8,
            ease: 'power2.out',
            scrollTrigger: st(el),
            onUpdate: () => { el.textContent = obj.v.toFixed(dec); }
          });
        });

      });
      return () => mm.revert();
    },
    { scope, dependencies: deps, revertOnUpdate: true }
  );
}
