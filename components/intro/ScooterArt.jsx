import { PARTS, PULSE, SPIN, VIEWBOX, WHEELS } from './scooterOutline';

/**
 * Outline-only line drawing of the Tunwal Lithino Pro (see scooterOutline.js). No fills —
 * fine warm-white contours, cyan lamps, red tail lamp.
 *
 * `hidden` renders every stroke undrawn (dash offset 1) from the very first server-rendered
 * frame, so nothing of the scooter can show before the intro starts drawing it.
 *
 * Class hooks (intro loader + Technology section):
 *   .sc-part[data-part]   build stages, in drawing order
 *   .sc-detail / .sc-wheel / .sc-led / .sc-tail   strokes by tone (pathLength 1)
 *   .sc-main              outer-contour strokes (slightly brighter)
 *   .sc-spin[data-wheel]  spokes / hub-motor bolts — rotate about the wheel centre
 *   .sc-spokes-f / .sc-spokes-r   same groups, legacy names
 *   .sc-glint             cyan glints that travel round the tyres while driving
 *   .sc-hot / .sc-pulse   bright head + yellow energy pulse along the contour
 *   .sc-reflection        mirrored copy under the ground line
 *   .sc-blur              motion-blur filter primitive
 */
export const SCOOTER_VIEWBOX = VIEWBOX;
export const SCOOTER_WHEELS = WHEELS;

const LINE = 'rgba(238,233,223,0.8)';
const MAIN = 'rgba(246,242,234,0.94)';
const CYAN = '#7DEBFF';
const RED = '#E3121B';
const TONE = {
  line: { cls: 'sc-detail', stroke: LINE, width: 1.35 },
  wheel: { cls: 'sc-wheel', stroke: LINE, width: 1.35 },
  lamp: { cls: 'sc-led', stroke: CYAN, width: 2.1 },
  tail: { cls: 'sc-tail', stroke: RED, width: 2.1 }
};
// The dash sits entirely before the path start (offset > 1, gap 2): with round caps, a dash
// ending exactly at the start would still paint a dot there.
export const UNDRAWN = { strokeDasharray: '1 2', strokeDashoffset: 1.002 };
const HIDDEN = UNDRAWN;

const circle = ({ cx, cy, r }, a0 = 0) => {
  const a = (a0 * Math.PI) / 180;
  const x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a);
  const x2 = cx - r * Math.cos(a), y2 = cy - r * Math.sin(a);
  return `M${x1.toFixed(1)},${y1.toFixed(1)}A${r},${r} 0 1 1 ${x2.toFixed(1)},${y2.toFixed(1)}A${r},${r} 0 1 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
};

export default function ScooterArt({ idPrefix = 'sc', className = '', reflection = false, hidden = false }) {
  const p = idPrefix;
  const { x, y, w, h, ground } = VIEWBOX;
  const pad = reflection ? 260 : 0;
  const hide = hidden ? HIDDEN : undefined;
  return (
    <svg viewBox={`${x} ${y} ${w} ${h + pad}`} className={className} fill="none" aria-hidden="true" focusable="false">
      <defs>
        <filter id={`${p}-glow`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="1.7" result="b" />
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
          <mask id={`${p}-rmask`} maskUnits="userSpaceOnUse" x={x} y={ground} width={w} height={pad + h}>
            <rect x={x} y={ground} width={w} height={pad + h} fill={`url(#${p}-fade)`} />
          </mask>
        )}
      </defs>

      <g className="sc-root">
        <g id={`${p}-lines`} className="sc-lines" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${p}-glow)`}>
          {PARTS.map((part) => (
            <g key={part.name} className="sc-part" data-part={part.name}>
              {part.paths.map((path, i) => {
                const t = TONE[path.tone] || TONE.line;
                return (
                  <path
                    key={i}
                    className={`${t.cls}${path.main ? ' sc-main' : ''}`}
                    d={path.d}
                    pathLength="1"
                    stroke={path.main && path.tone === 'line' ? MAIN : t.stroke}
                    strokeWidth={path.main ? t.width + 0.25 : t.width}
                    style={hide}
                  />
                );
              })}
            </g>
          ))}
          {['rear', 'front'].map((wheel) => (
            <g key={wheel} className={`sc-spin sc-spokes-${wheel[0]}`} data-wheel={wheel} data-cx={WHEELS[wheel].cx} data-cy={WHEELS[wheel].cy}>
              <path className="sc-spoke" d={SPIN[wheel]} pathLength="1" stroke={LINE} strokeWidth="1.15" style={hide} />
            </g>
          ))}
        </g>

        {/* wheel glints (cyan, travel round the tyres while driving) */}
        <g className="sc-glints" stroke={CYAN} strokeWidth="1.8" strokeLinecap="round" filter={`url(#${p}-hard)`} opacity="0">
          <path className="sc-glint" d={circle(WHEELS.rear, 200)} pathLength="1" strokeDasharray="0.06 0.44" />
          <path className="sc-glint" d={circle(WHEELS.front, 200)} pathLength="1" strokeDasharray="0.06 0.44" />
        </g>

        {/* energy: bright head + yellow pulse along the contour */}
        <path className="sc-hot" d={PULSE} pathLength="1" stroke="#FFF7E0" strokeWidth="2.4" strokeLinecap="round" filter={`url(#${p}-hard)`} opacity="0" />
        <path className="sc-pulse" d={PULSE} pathLength="1" stroke="#F5B921" strokeWidth="2.2" strokeLinecap="round" filter={`url(#${p}-hard)`} opacity="0" />

        {reflection && (
          <g className="sc-reflection" mask={`url(#${p}-rmask)`} opacity="0">
            <use href={`#${p}-lines`} transform={`translate(0 ${ground * 2}) scale(1 -1)`} />
          </g>
        )}
      </g>
    </svg>
  );
}
