'use client';
import { useRef, useState } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { setIntroState } from '@/lib/intro';
import ScooterArt, { SCOOTER_VIEWBOX, SCOOTER_WHEELS, UNDRAWN } from './ScooterArt';
import Picture from '@/components/Picture';

// Scooter width on screen; the SVG adds a reflection band (260 units) below the ground line.
const STAGE_W = 'min(86vw, 78vh, 760px)';
const V = SCOOTER_VIEWBOX;
const REFLECT = 260;
const GROUND_Y = V.ground - V.y; // ground line, from the top of the viewBox
const GROUND_FROM_CENTRE = (GROUND_Y - V.h / 2) / V.w; // × stage width
const GROUND_IN_STAGE = (GROUND_Y / (V.h + REFLECT)) * 100; // % of stage height
const TAIL_IN_STAGE = (V.tailX - V.x) / V.w;

// Build order and pace (seconds). The particle rides each stage's longest line.
const STAGES = [
  ['rearWheel', 0.26],
  ['rearBody', 0.3],
  ['seat', 0.18],
  ['floor', 0.2],
  ['front', 0.24],
  ['frontWheel', 0.26],
  ['handlebar', 0.22],
  ['details', 0.14]
];
const HOP = 0.045; // particle jump between stages

/**
 * Intro: a single electric particle draws the Tunwal Lithino Pro stage by stage — rear tyre,
 * rear body, seat, floor, apron, front wheel, handlebar, lamps — the outline pulses once, the
 * wheels start to turn and it pulls away, uncovering the homepage in its wake.
 *
 * Full loads of "/" only (never on client-side navigation), skipped for reduced motion.
 * ≈3.3s on desktop, ≈2.6s on phones; it waits for `load` at most 0.6s and never holds a
 * ready page. Everything starts undrawn in the server HTML (ScooterArt `hidden`), so no
 * static outline can flash first. CSS failsafe removes the overlay at 7s.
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

      // Phones / low-powered devices: faster pace, no reflection, no blur filter.
      const lite = window.matchMedia('(max-width: 640px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
      const pace = lite ? 0.78 : 1;

      setIntroState('playing');
      html.classList.add('bev-loading');
      const q = gsap.utils.selector(root);
      const el = root.current;
      const svg = q('svg')[0];
      const stageEl = q('.ld-stage')[0];
      const hot = q('.sc-hot')[0];
      const pulse = q('.sc-pulse')[0];
      const particle = q('.ld-particle')[0];
      const trail = q('.ld-trail')[0];
      const blur = q('.sc-blur')[0];
      const glints = q('.sc-glint');
      const spin = { rear: q('.sc-spin[data-wheel="rear"]')[0], front: q('.sc-spin[data-wheel="front"]')[0] };
      const spoke = { rear: q('.sc-spin[data-wheel="rear"] path')[0], front: q('.sc-spin[data-wheel="front"] path')[0] };
      const part = (name) => q(`.sc-part[data-part="${name}"] path`);

      gsap.set(particle, { autoAlpha: 0, scale: 0.4 });
      gsap.set(trail, { scaleX: 0, autoAlpha: 0, transformOrigin: '100% 50%' });
      el.classList.add('is-live'); // lines become visible (still undrawn)

      // SVG point → loader coordinates (the particle is HTML)
      const pointOn = (path, t) => {
        const pt = path.getPointAtLength(path.getTotalLength() * t);
        const m = path.getScreenCTM();
        const box = el.getBoundingClientRect();
        if (!m) return { x: 0, y: 0 };
        return { x: pt.x * m.a + pt.y * m.c + m.e - box.left, y: pt.x * m.b + pt.y * m.d + m.f - box.top };
      };
      const longest = (paths) => paths.reduce((a, b) => (b.getTotalLength() > a.getTotalLength() ? b : a), paths[0]);

      // Wheels turn by exactly the distance travelled: angle = distance / radius.
      const wheelScale = () => svg.getBoundingClientRect().width / V.w; // px per SVG unit
      const rollTo = (px) => {
        const deg = (px / (SCOOTER_WHEELS.rear.r * wheelScale())) * (180 / Math.PI);
        gsap.set(spin.rear, { rotation: deg, svgOrigin: `${SCOOTER_WHEELS.rear.cx} ${SCOOTER_WHEELS.rear.cy}` });
        gsap.set(spin.front, { rotation: deg, svgOrigin: `${SCOOTER_WHEELS.front.cx} ${SCOOTER_WHEELS.front.cy}` });
      };
      rollTo(0);

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      let waitTimer;
      let onLoad;

      tl.to(q('.ld-brand'), { autoAlpha: 1, duration: 0.45 }, 0.05);

      // 1–2: the particle sparks at the rear tyre
      const first = longest(part('rearWheel'));
      gsap.set(particle, pointOn(first, 0));
      tl.to(particle, { autoAlpha: 1, scale: 1, duration: 0.18, ease: 'back.out(2)' }, 0.1);

      // 3: construction, stage by stage
      let t = 0.2;
      STAGES.forEach(([name, dur], i) => {
        const d = dur * pace;
        const paths = part(name);
        if (!paths.length) return;
        const mains = paths.filter((p) => p.classList.contains('sc-main'));
        const lead = longest(mains.length ? mains : paths); // the outer contour leads where there is one
        const rest = paths.filter((p) => p !== lead);
        if (i > 0) {
          tl.to(particle, { x: () => pointOn(lead, 0).x, y: () => pointOn(lead, 0).y, duration: HOP, ease: 'power1.inOut' }, t);
          t += HOP;
        }
        const prog = { p: 0 };
        tl.to(prog, {
          p: 1,
          duration: d,
          ease: 'none',
          onUpdate: () => {
            lead.style.strokeDashoffset = UNDRAWN.strokeDashoffset * (1 - prog.p);
            gsap.set(particle, pointOn(lead, prog.p));
          }
        }, t);
        if (rest.length) tl.to(rest, { strokeDashoffset: 0, duration: d * 0.9, stagger: (d * 0.5) / rest.length, ease: 'power1.inOut' }, t + d * 0.08);
        if (name === 'rearWheel') tl.to(spoke.rear, { strokeDashoffset: 0, duration: d, ease: 'power1.inOut' }, t + d * 0.3);
        if (name === 'frontWheel') tl.to(spoke.front, { strokeDashoffset: 0, duration: d, ease: 'power1.inOut' }, t + d * 0.3);
        t += d;
      });

      // 4: complete — particle out, one restrained pulse, ground light, a first turn of the wheels
      gsap.set(hot, { strokeDasharray: '0.04 1', strokeDashoffset: 0.04 });
      gsap.set(pulse, { strokeDasharray: '0.08 1', strokeDashoffset: 0.08 });
      const creep = { x: 0 };
      tl.to(particle, { autoAlpha: 0, scale: 0.6, duration: 0.2 }, t - 0.04)
        .set(pulse, { opacity: 0.85 }, t - 0.05)
        .to(pulse, { strokeDashoffset: -1, duration: 0.5, ease: 'power2.inOut' }, t - 0.05)
        .to(pulse, { opacity: 0, duration: 0.15 }, t + 0.35)
        .to(q('.ld-road'), { autoAlpha: 1, scaleX: 1, duration: 0.6, ease: 'expo.out' }, t - 0.7)
        .to(q('.sc-glints'), { opacity: lite ? 0 : 0.75, duration: 0.25 }, t + 0.05)
        .to(creep, { x: 6, duration: 0.3, ease: 'sine.inOut', onUpdate: () => { gsap.set(stageEl, { x: creep.x }); rollTo(creep.x); } }, t + 0.08);
      if (!lite) tl.to(q('.sc-reflection'), { opacity: 0.26, duration: 0.5 }, t - 0.45);
      tl.addLabel('ready', t + 0.38);

      // Don't drive off before the page underneath has loaded — but never wait more than 0.6s.
      tl.addPause('ready', () => {
        if (document.readyState === 'complete') return tl.resume();
        onLoad = () => { window.removeEventListener('load', onLoad); clearTimeout(waitTimer); tl.resume(); };
        waitTimer = setTimeout(onLoad, 600);
        window.addEventListener('load', onLoad);
      });

      // 5: pull away — wheels roll with the movement, a soft light trail, the homepage uncovered behind it
      const D = lite ? 0.85 : 0.95;
      const travel = { x: 6 };
      const wipe = { ramp: 0 }; // eases the reveal in, so the page behind the tail never jumps into view
      const startX = () => 6;
      tl.addLabel('drive', 'ready')
        .call(() => { if (!lite) svg.querySelector('.sc-root').setAttribute('filter', 'url(#ld-blur)'); }, null, 'drive')
        .to(glints, { strokeDashoffset: -3, duration: D + 0.1, ease: 'power2.in' }, 'drive')
        .to(trail, { autoAlpha: 1, scaleX: 1, duration: D * 0.8, ease: 'power2.in' }, 'drive+=0.1')
        .fromTo(travel, { x: startX }, {
          x: () => window.innerWidth - stageEl.getBoundingClientRect().left + 40,
          duration: D,
          ease: 'power2.in',
          onUpdate: () => {
            gsap.set(stageEl, { x: travel.x });
            rollTo(travel.x);
            const r = svg.getBoundingClientRect();
            const rear = ((r.left + r.width * TAIL_IN_STAGE) / window.innerWidth) * 100 - 4;
            el.style.setProperty('--edge', `${Math.max(0, Math.min(100, rear * wipe.ramp))}%`);
          }
        }, 'drive+=0.05')
        .to(wipe, { ramp: 1, duration: D * 0.5, ease: 'power1.in' }, 'drive+=0.05')
        .to(q('.ld-brand, .ld-skip'), { autoAlpha: 0, duration: 0.25 }, 'drive')
        .call(() => setIntroState('revealing'), null, `drive+=${(D * 0.35).toFixed(2)}`);
      if (!lite) tl.to(blur, { attr: { stdDeviation: '4 0' }, duration: D, ease: 'power2.in' }, 'drive+=0.15');
      tl.to(el, { '--edge': '100%', duration: 0.2, ease: 'power1.in' }, `drive+=${D}`)
        .call(() => {
          html.classList.remove('bev-loading');
          html.setAttribute('data-intro', 'seen');
          setIntroState('done');
          setGone(true);
        }, null, '+=0.02');

      // Skip: finish the drawing instantly and go straight to the drive-off.
      const skipNow = () => {
        if (tl.time() >= tl.labels.drive) return;
        gsap.set(q('.sc-part path, .sc-spin path'), { strokeDashoffset: 0 });
        gsap.set([particle, hot, pulse], { autoAlpha: 0 });
        gsap.set(q('.ld-road'), { autoAlpha: 1, scaleX: 1 });
        tl.seek(tl.labels.drive + 0.01).resume().timeScale(1.3);
      };
      const onKey = (e) => { if (e.key === 'Escape') skipNow(); };
      const skipBtn = q('.ld-skip')[0];
      window.addEventListener('keydown', onKey);
      skipBtn?.addEventListener('click', skipNow);

      return () => {
        tl.kill();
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
            className="ld-trail invisible opacity-0 absolute right-[97%] h-px w-[60vw] bg-gradient-to-r from-transparent via-[#F5A900]/25 to-[#FFE6A8]/70"
            style={{ top: `${(GROUND_IN_STAGE - 4).toFixed(2)}%` }}
          />
          <ScooterArt idPrefix="ld" reflection hidden className="relative w-full h-auto overflow-visible" />
        </div>
      </div>

      {/* electric particle */}
      <div
        aria-hidden="true"
        className="ld-particle absolute left-0 top-0 -ml-1.5 -mt-1.5 w-3 h-3 rounded-full bg-white pointer-events-none opacity-0"
        style={{ boxShadow: '0 0 8px 2px #FFE7A3, 0 0 24px 8px rgba(245,169,0,0.35)' }}
      />

      {/* brand */}
      <Picture sizes="90px"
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
