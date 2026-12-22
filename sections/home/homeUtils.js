// Shared helpers for homepage sections.

/** A spec value is shown only if it is present and not a seed placeholder ("Sample", "Verify"…). */
export function isVerifiedSpec(v) {
  if (v === undefined || v === null || v === '') return false;
  return !/sample|verify|tbc|placeholder/i.test(String(v));
}

/** Strip CMS demo suffixes like "(Sample)" from display names. */
export function cleanName(name = '') {
  return String(name).replace(/\s*\((sample|demo)\)\s*/i, ' ').trim();
}

/** Energy gradient sampled per letter: yellow → orange → red. t in [0,1]. */
export function energyAt(t) {
  const stops = [
    [0, [245, 169, 0]],
    [0.55, [255, 122, 26]],
    [1, [215, 25, 32]]
  ];
  let i = 0;
  while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
  const [t0, c0] = stops[i];
  const [t1, c1] = stops[i + 1];
  const k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  const c = c0.map((v, j) => Math.round(v + (c1[j] - v) * k));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/** Find the CMS homepage section record for a type (for editable headings). */
export function sectionFor(sections = [], ...types) {
  return sections.find((s) => types.includes(s.type)) || {};
}

/**
 * The public API only returns enabled sections, so a CMS section type that is
 * missing means an admin switched it off. With no CMS data at all (API down),
 * everything renders from defaults.
 */
export function isEnabled(sections = [], ...types) {
  if (!sections.length) return true;
  return sections.some((s) => types.includes(s.type));
}
