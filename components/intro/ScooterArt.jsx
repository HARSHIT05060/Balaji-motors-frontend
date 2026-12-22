import { FRONT_RIM, PARTS, SILHOUETTE, TYRES, VIEWBOX } from './scooterOutline';

/**
 * Outline-only line drawing of the Balaji EV scooter, traced from the product
 * render (see scooterOutline.js). No fills — thin warm-white contour lines,
 * cyan headlight and wheel glints, red tail light.
 *
 * Class hooks used by the intro / Technology section:
 *   .sc-trace   outer contour (the light particle travels it)   id `${p}-body`
 *   .sc-hot     bright head segment that rides the contour
 *   .sc-pulse   yellow energy pulse
 *   .sc-part[data-part]  per-component groups; paths inside are .sc-detail / .sc-wheel
 *   .sc-led / .sc-tail   headlight / tail-light strokes
 *   .sc-spokes-f         front-rim spokes (re-drawn per frame for rotation)
 *   .sc-glint            cyan wheel glints
 *   .sc-reflection       mirrored copy under the ground line
 *   .sc-blur             motion-blur filter primitive
 */
export const SCOOTER_VIEWBOX = VIEWBOX;

const rad = (a) => (a * Math.PI) / 180;

/** Five twin spokes of the 3/4-view front rim at rotation `theta` (degrees). */
export function frontSpokesD(theta = 0) {
  const { hub, rim } = FRONT_RIM;
  let d = '';
  for (let i = 0; i < 5; i++) {
    for (const off of [-5, 5]) {
      const a = rad(theta + i * 72 + off);
      const b = rad(theta + i * 72 + off * 0.35);
      const x1 = hub.cx + hub.rx * Math.cos(b), y1 = hub.cy + hub.ry * Math.sin(b);
      const x2 = rim.cx + rim.rx * Math.cos(a), y2 = rim.cy + rim.ry * Math.sin(a);
      d += `M${x1.toFixed(1)},${y1.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}`;
    }
  }
  return d;
}

function arcD({ cx, cy, rx, ry, a0, a1 }) {
  const n = Math.max(8, Math.round(Math.abs(a1 - a0) / 8));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    d += `${i ? 'L' : 'M'}${(cx + rx * Math.cos(a)).toFixed(1)},${(cy + ry * Math.sin(a)).toFixed(1)}`;
  }
  return d;
}

const LINE = 'rgba(238,233,223,0.78)';
const CYAN = '#7DEBFF';
const RED = '#E3121B';

export default function ScooterArt({ idPrefix = 'sc', className = '', reflection = false }) {
  const p = idPrefix;
  const { w, h, ground } = VIEWBOX;
  const pad = reflection ? 260 : 0;
  return (
    <svg viewBox={`0 0 ${w} ${h + pad}`} className={className} fill="none" aria-hidden="true" focusable="false">
      <defs>
        <filter id={`${p}-glow`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="1.8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`${p}-hard`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`${p}-blur`} x="-30%" y="-5%" width="160%" height="110%">
          <feGaussianBlur className="sc-blur" stdDeviation="0 0" />
        </filter>
        {reflection && (
          <linearGradient id={`${p}-fade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        )}
        {reflection && (
          <mask id={`${p}-rmask`} maskUnits="userSpaceOnUse" x="0" y={ground} width={w} height={pad}>
            <rect x="0" y={ground} width={w} height={pad} fill={`url(#${p}-fade)`} />
          </mask>
        )}
      </defs>

      <g className="sc-root">
        <g id={`${p}-lines`} className="sc-lines" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${p}-glow)`}>
          {PARTS.map((part) => {
            const isWheel = part.name === 'rearWheel' || part.name === 'frontWheel';
            const isLed = part.name === 'headlight';
            const isTail = part.name === 'tail';
            const cls = isLed ? 'sc-led' : isTail ? 'sc-tail' : isWheel ? 'sc-wheel' : 'sc-detail';
            return (
              <g key={part.name} className="sc-part" data-part={part.name}>
                {part.paths.map((d, i) => (
                  <path
                    key={i}
                    className={cls}
                    d={d}
                    pathLength="1"
                    stroke={isLed ? CYAN : isTail ? RED : LINE}
                    strokeWidth={isLed || isTail ? 2.2 : 1.2}
                  />
                ))}
                {part.name === 'frontWheel' && (
                  <path className="sc-spokes-f" d={frontSpokesD(0)} stroke={LINE} strokeWidth="1" opacity="0" />
                )}
              </g>
            );
          })}
          <g className="sc-spokes-r" />
          <path className="sc-trace" id={`${p}-body`} d={SILHOUETTE} pathLength="1" stroke="#F4EFE6" strokeWidth="1.55" />
        </g>

        {/* wheel glints (cyan, travel round the tyre while driving) */}
        <g className="sc-glints" stroke={CYAN} strokeWidth="1.8" strokeLinecap="round" filter={`url(#${p}-hard)`} opacity="0">
          <path className="sc-glint" d={arcD(TYRES.front)} pathLength="1" strokeDasharray="0.07 0.43" />
          <path className="sc-glint" d={arcD(TYRES.rear)} pathLength="1" strokeDasharray="0.07 0.43" />
        </g>

        {/* energy: bright head + yellow pulse along the contour */}
        <path className="sc-hot" d={SILHOUETTE} pathLength="1" stroke="#FFF7E0" strokeWidth="2.4" strokeLinecap="round" filter={`url(#${p}-hard)`} opacity="0" />
        <path className="sc-pulse" d={SILHOUETTE} pathLength="1" stroke="#F5B921" strokeWidth="2.2" strokeLinecap="round" filter={`url(#${p}-hard)`} opacity="0" />

        {reflection && (
          <g className="sc-reflection" mask={`url(#${p}-rmask)`} opacity="0">
            <use href={`#${p}-lines`} transform={`translate(0 ${ground * 2}) scale(1 -1)`} />
          </g>
        )}
      </g>
    </svg>
  );
}
