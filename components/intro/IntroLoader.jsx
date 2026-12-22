'use client';
import { useRef, useState } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { setIntroState } from '@/lib/intro';
import ScooterArt, { SCOOTER_VIEWBOX, frontSpokesD } from './ScooterArt';

// Scooter width on screen. The outline's visible height is 0.873× this; the SVG adds a
// reflection band below the ground line (260 units), so the stage is 1.105× as tall.
const STAGE_W = 'min(82vw, 62vh, 700px)';
const V = SCOOTER_VIEWBOX;
const GROUND_FROM_CENTRE = (V.ground - V.h / 2) / V.w; // ground line below the outline's centre, × width
const GROUND_IN_STAGE = (V.ground / (V.h + 260)) * 100; // ground line, % of stage height

/**
 * Intro: an electric current traces the Balaji EV scooter — outline traced from the
 * product render — then it pulls away and the homepage is uncovered in its wake.
 *
 * Plays on full loads of "/" only (never on client-side navigation), skips for
 * reduced motion, and never holds a ready page: it waits for `load` at most 1s and
 * runs ≈4.5s on desktop, ≈3s on phones. CSS failsafes remove it at 7s.
 */
export default function IntroLoader() {
  const root = useRef(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      const html = document.documentElement;
      const skip =
        window.__bevLoaderPlayed ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        (window.__bevFirstPath !== undefined && window.__bevFirstPath !== '/');
      window.__bevLoaderPlayed = true;
      if (skip) {
        html.setAttribute('data-intro', 'seen');
        setGone(true);
        return;
      }

      // Phones and low-powered devices get a lighter cut: one continuous trace,
      // no reflection, no wheel glints, no blur filter.
      const lite = window.matchMedia('(max-width: 640px)').matches || (navigator.hardwareConcurrency || 8) <= 4;

      setIntroState('playing');
      html.classList.add('bev-loading');
      const q = gsap.utils.selector(root);
      const el = root.current;
      const svg = q('svg')[0];
      const stageEl = q('.ld-stage')[0];
      const trace = q('.sc-trace')[0];
      const hot = q('.sc-hot')[0];
      const pulse = q('.sc-pulse')[0];
      const lines = q('.sc-detail, .sc-wheel, .sc-led, .sc-tail');
      const spokes = q('.sc-spokes-f')[0];
      const glints = q('.sc-glint');
      const particle = q('.ld-particle')[0];
      const trail = q('.ld-trail')[0];
      const blur = q('.sc-blur')[0];
      const part = (name) => q(`.sc-part[data-part="${name}"] path:not(.sc-spokes-f)`);

      gsap.set([trace, ...lines], { strokeDasharray: '1 1', strokeDashoffset: 1 });
      gsap.set(hot, { strokeDasharray: '0.04 1', strokeDashoffset: 0.04, opacity: 0 });
      gsap.set(pulse, { strokeDasharray: '0.08 1', strokeDashoffset: 0.08, opacity: 0 });
      gsap.set(particle, { autoAlpha: 0, scale: 0.4 });
      gsap.set(trail, { scaleX: 0, autoAlpha: 0, transformOrigin: '100% 50%' });

      // map a point on any SVG path to loader coordinates (the particle is HTML)
      const pointOn = (path, t) => {
        const pt = path.getPointAtLength(path.getTotalLength() * t);
        const m = path.getScreenCTM();
        const box = el.getBoundingClientRect();
        if (!m) return { x: 0, y: 0 };
        return { x: pt.x * m.a + pt.y * m.c + m.e - box.left, y: pt.x * m.b + pt.y * m.d + m.f - box.top };
      };
      const longest = (paths) => paths.reduce((a, b) => (b.getTotalLength() > a.getTotalLength() ? b : a), paths[0]);
      // draw `lead` while the particle rides its tip
      const ride = (tl, lead, dur, at, ease = 'none') => {
        const prog = { p: 0 };
        tl.to(prog, {
          p: 1,
          duration: dur,
          ease,
          onUpdate: () => {
            lead.style.strokeDashoffset = 1 - prog.p;
            if (lead === trace) hot.style.strokeDashoffset = 0.04 - prog.p;
            gsap.set(particle, pointOn(lead, prog.p));
          }
        }, at);
      };

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      const spin = { th: 0 };
      const wipe = { ramp: 0 };
      let waitTimer;
      let onLoad;

      tl.to(q('.ld-brand'), { autoAlpha: 1, duration: 0.6 }, 0.1);

      if (lite) {
        // One continuous trace of the contour; the details settle in behind it.
        gsap.set(particle, pointOn(trace, 0));
        tl.to(particle, { autoAlpha: 1, scale: 1, duration: 0.3 }, 0.2).set(hot, { opacity: 1 }, 0.3);
        ride(tl, trace, 1.25, 0.3, 'power1.inOut');
        tl.to(lines, { strokeDashoffset: 0, duration: 0.7, stagger: 0.9 / lines.length, ease: 'power1.inOut' }, 0.55)
          .to(spokes, { opacity: 1, duration: 0.4 }, 1.2)
          .to([particle, hot], { autoAlpha: 0, duration: 0.3 }, 1.55)
          .to(q('.ld-road'), { autoAlpha: 1, scaleX: 1, duration: 0.7, ease: 'expo.out' }, 1.3)
          .addLabel('ready', 1.85);
      } else {
        // The current visits each component in build order.
        const STEPS = [
          { name: 'rearWheel', dur: 0.28 },
          { name: 'body', dur: 0.78, lead: trace },
          { name: 'seat', dur: 0.2 },
          { name: 'front', dur: 0.24 },
          { name: 'frontWheel', dur: 0.28 },
          { name: 'handlebar', dur: 0.28 },
          { name: 'headlight', dur: 0.16, with: 'tail' }
        ];
        let t = 0.35;
        gsap.set(particle, pointOn(longest(part('rearWheel')), 0));
        tl.to(particle, { autoAlpha: 1, scale: 1, duration: 0.3 }, 0.15);
        STEPS.forEach((step, i) => {
          const group = part(step.name).concat(step.with ? part(step.with) : []);
          const lead = step.lead || longest(group);
          const rest = group.filter((g) => g !== lead);
          if (i > 0) {
            tl.to(particle, { x: () => pointOn(lead, 0).x, y: () => pointOn(lead, 0).y, duration: 0.07, ease: 'power1.inOut' }, t);
            t += 0.07;
          }
          if (lead === trace) tl.set(hot, { opacity: 1 }, t).to(hot, { opacity: 0, duration: 0.15 }, t + step.dur);
          ride(tl, lead, step.dur, t, step.lead ? 'power1.inOut' : 'none');
          if (rest.length) tl.to(rest, { strokeDashoffset: 0, duration: step.dur, stagger: (step.dur * 0.4) / rest.length, ease: 'power1.inOut' }, t);
          if (step.name === 'frontWheel') tl.to(spokes, { opacity: 1, duration: 0.3 }, t + 0.1);
          t += step.dur;
        });
        tl.to(particle, { autoAlpha: 0, scale: 0.6, duration: 0.25 }, t - 0.05)
          // one energy pulse through the finished outline; ground and reflection settle in
          .set(pulse, { opacity: 0.9 }, t - 0.1)
          .to(pulse, { strokeDashoffset: -1, duration: 0.75, ease: 'power2.inOut' }, t - 0.1)
          .to(pulse, { opacity: 0, duration: 0.2 }, t + 0.5)
          .to(q('.ld-road'), { autoAlpha: 1, scaleX: 1, duration: 0.8, ease: 'expo.out' }, t - 0.9)
          .to(q('.sc-reflection'), { opacity: 0.28, duration: 0.7 }, t - 0.6)
          .addLabel('ready', t + 0.35);
      }

      // Don't drive off before the page underneath is ready — but never wait more than 1s.
      tl.addPause('ready', () => {
        if (document.readyState === 'complete') return tl.resume();
        onLoad = () => { window.removeEventListener('load', onLoad); clearTimeout(waitTimer); tl.resume(); };
        waitTimer = setTimeout(onLoad, 1000);
        window.addEventListener('load', onLoad);
      });

      // Pull away: wheels turn with the speed, a soft light trail, the homepage uncovered behind it.
      const D = lite ? 1.05 : 1.25;
      tl.addLabel('drive', 'ready')
        .call(() => { if (!lite) svg.querySelector('.sc-root').setAttribute('filter', 'url(#ld-blur)'); }, null, 'drive')
        .to(spin, { th: 900, duration: D + 0.2, ease: 'power2.in', onUpdate: () => spokes.setAttribute('d', frontSpokesD(spin.th)) }, 'drive')
        .to(q('.sc-glints'), { opacity: lite ? 0 : 0.8, duration: 0.25 }, 'drive')
        .to(glints, { strokeDashoffset: -5, duration: D + 0.2, ease: 'power2.in' }, 'drive')
        .to(trail, { autoAlpha: 1, scaleX: 1, duration: D * 0.8, ease: 'power2.in' }, 'drive+=0.15')
        .to(stageEl, {
          x: () => window.innerWidth - stageEl.getBoundingClientRect().left + 40,
          duration: D,
          ease: 'power2.in',
          onUpdate: () => {
            const r = svg.getBoundingClientRect();
            const rear = ((r.left + r.width * (V.tailX / V.w)) / window.innerWidth) * 100 - 4;
            el.style.setProperty('--edge', `${Math.max(0, Math.min(100, rear * wipe.ramp))}%`);
          }
        }, 'drive+=0.1')
        .to(wipe, { ramp: 1, duration: D * 0.5, ease: 'power1.in' }, 'drive+=0.1')
        .to(q('.ld-brand, .ld-skip'), { autoAlpha: 0, duration: 0.3 }, 'drive')
        .call(() => setIntroState('revealing'), null, `drive+=${(D * 0.35).toFixed(2)}`);
      if (!lite) tl.to(blur, { attr: { stdDeviation: '5 0' }, duration: D, ease: 'power2.in' }, 'drive+=0.2');
      tl.to(el, { '--edge': '100%', duration: 0.25, ease: 'power1.in' }, `drive+=${D}`)
        .call(() => {
          html.classList.remove('bev-loading');
          html.setAttribute('data-intro', 'seen');
          setIntroState('done');
          setGone(true);
        }, null, '+=0.02');

      // Skip: complete the drawing instantly and go straight to the drive-off.
      const skipNow = () => {
        if (tl.time() >= tl.labels.drive) return;
        gsap.set([trace, ...lines], { strokeDashoffset: 0 });
        gsap.set(spokes, { opacity: 1 });
        gsap.set([particle, hot, pulse], { autoAlpha: 0 });
        gsap.set(q('.ld-road'), { autoAlpha: 1, scaleX: 1 });
        tl.seek(tl.labels.drive + 0.01).resume().timeScale(1.3);
      };
      const onKey = (e) => { if (e.key === 'Escape') skipNow(); };
      const skipBtn = q('.ld-skip')[0];
      window.addEventListener('keydown', onKey);
      skipBtn?.addEventListener('click', skipNow);

      return () => {
        window.removeEventListener('keydown', onKey);
        skipBtn?.removeEventListener('click', skipNow);
        if (onLoad) window.removeEventListener('load', onLoad);
        clearTimeout(waitTimer);
        html.classList.remove('bev-loading');
        if (window.__bevIntro !== 'done') setIntroState('done');
      };
    },
    { scope: root }
  );

  if (gone) return null;

  return (
    <div
      ref={root}
      className="bev-loader"
      style={{
        '--edge': '0%',
        WebkitMaskImage: 'linear-gradient(90deg, transparent calc(var(--edge) - 8%), #000 var(--edge))',
        maskImage: 'linear-gradient(90deg, transparent calc(var(--edge) - 8%), #000 var(--edge))'
      }}
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Loading Balaji EV Motors</span>

      {/* ground light */}
      <div
        aria-hidden="true"
        className="ld-road absolute left-0 right-0 h-px opacity-0 scale-x-0 bg-gradient-to-r from-transparent via-[#F5A900]/45 to-transparent"
        style={{ top: `calc(50% + ${STAGE_W} * ${GROUND_FROM_CENTRE.toFixed(4)} + 2vh)` }}
      />

      {/* scooter */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div
          className="ld-stage absolute will-change-transform"
          style={{ width: STAGE_W, left: `calc(50% - ${STAGE_W} / 2)`, top: `calc(50% - ${STAGE_W} * ${(V.h / 2 / V.w).toFixed(4)} + 2vh)` }}
        >
          {/* light trail, anchored to the tail just above the ground line */}
          <div
            className="ld-trail absolute right-[97%] h-px w-[60vw] bg-gradient-to-r from-transparent via-[#F5A900]/25 to-[#FFE6A8]/70"
            style={{ top: `${(GROUND_IN_STAGE - 4).toFixed(2)}%` }}
          />
          <ScooterArt idPrefix="ld" reflection className="relative w-full h-auto overflow-visible" />
        </div>
      </div>

      {/* electric particle */}
      <div
        aria-hidden="true"
        className="ld-particle absolute left-0 top-0 -ml-1.5 -mt-1.5 w-3 h-3 rounded-full bg-white pointer-events-none"
        style={{ boxShadow: '0 0 8px 2px #FFE7A3, 0 0 24px 8px rgba(245,169,0,0.35)' }}
      />

      {/* brand */}
      <img
        src="/images/brand/emblem-dark.png"
        alt=""
        width="360"
        height="176"
        className="ld-brand opacity-0 invisible absolute top-6 left-6 sm:top-8 sm:left-10 h-7 sm:h-8 w-auto"
      />

      <button
        type="button"
        className="ld-skip absolute bottom-6 right-6 sm:bottom-8 sm:right-10 font-label text-[11px] tracking-[0.24em] uppercase text-white/40 hover:text-white transition px-3 py-2"
      >
        Skip
      </button>
    </div>
  );
}
