// Wheel geometry for the scooter line art: real circles, so tyres stay round while rotating.
// Shared by the preview (preview.js) and the site component (components/intro/ScooterArt.jsx
// re-implements the same maths so the app does not import from tools/).
const rad = (a) => (a * Math.PI) / 180;
const P = (cx, cy, r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
const f = (n) => n.toFixed(1);

/** Full circle as a path (pathLength-friendly, starts at angle a0). */
function circleD(cx, cy, r, a0 = 90) {
  const [x1, y1] = P(cx, cy, r, a0);
  const [x2, y2] = P(cx, cy, r, a0 + 180);
  return `M${f(x1)},${f(y1)}A${f(r)},${f(r)} 0 1 1 ${f(x2)},${f(y2)}A${f(r)},${f(r)} 0 1 1 ${f(x1)},${f(y1)}`;
}

/** Five tapered alloy spokes (front), relative to the hub centre, at rotation 0. */
function spokesD(cx, cy, r) {
  let d = '';
  for (let i = 0; i < 5; i++) {
    const a = -90 + i * 72;
    const h1 = P(cx, cy, r * 0.2, a - 11), h2 = P(cx, cy, r * 0.2, a + 11);
    const m1 = P(cx, cy, r * 0.4, a - 7), m2 = P(cx, cy, r * 0.4, a + 7);
    const o1 = P(cx, cy, r * 0.585, a - 12), o2 = P(cx, cy, r * 0.585, a + 12);
    d += `M${f(h1[0])},${f(h1[1])}Q${f(m1[0])},${f(m1[1])} ${f(o1[0])},${f(o1[1])}`;
    d += `M${f(h2[0])},${f(h2[1])}Q${f(m2[0])},${f(m2[1])} ${f(o2[0])},${f(o2[1])}`;
  }
  return d;
}

/** Hub-motor face (rear): six bolt heads on a ring + cover seam. */
function motorD(cx, cy, r) {
  let d = '';
  for (let i = 0; i < 6; i++) {
    const [x, y] = P(cx, cy, r * 0.34, i * 60 + 30);
    d += circleD(x, y, r * 0.035, 0);
  }
  const s1 = P(cx, cy, r * 0.48, 200), s2 = P(cx, cy, r * 0.48, 250);
  d += `M${f(s1[0])},${f(s1[1])}A${f(r * 0.48)},${f(r * 0.48)} 0 0 1 ${f(s2[0])},${f(s2[1])}`;
  return d;
}

/** Static (non-rotating) rings of a wheel: tyre, tread line, rim, hub. */
function wheelRings({ cx, cy, r }, kind) {
  return [
    circleD(cx, cy, r, 135), // tyre outer
    circleD(cx, cy, r * 0.885, 135), // tread / sidewall shoulder
    circleD(cx, cy, r * 0.62, 135), // rim edge
    kind === 'front' ? circleD(cx, cy, r * 0.585, 135) : circleD(cx, cy, r * 0.54, 135), // rim lip / motor cover
    circleD(cx, cy, r * (kind === 'front' ? 0.17 : 0.13), 135) // hub
  ];
}

/** Parts that turn with the wheel. */
function wheelSpin({ cx, cy, r }, kind) {
  return kind === 'front' ? spokesD(cx, cy, r) : motorD(cx, cy, r);
}

module.exports = { circleD, spokesD, motorD, wheelRings, wheelSpin };
