// node preview.js <src.png> <trace.json> <outdir>  →  overlay.png (lines over the photo) + wire.png (final look)
const path = require('path');
const fs = require('fs');
const sharp = require(path.join(__dirname, '../../node_modules/sharp'));
const { wheelRings, wheelSpin } = require('./wheels');
const extras = require('./extras');

const [src, json, outdir] = process.argv.slice(2);
const t = JSON.parse(fs.readFileSync(json, 'utf8'));
const [W, H] = t.size;
const COL = { rearWheel: '#00E5FF', rearBody: '#FF2BD6', seat: '#B388FF', floor: '#FFD600', front: '#00E676', frontSuspension: '#FF6D00', frontWheel: '#00E5FF', handlebar: '#FF1744', headlight: '#2979FF', tail: '#D50000' };

function layers() {
  const L = [];
  for (const [k, arr] of Object.entries(t.parts)) for (const p of arr) L.push({ part: k, d: p.d, kind: p.kind });
  for (const [k, arr] of Object.entries(extras(t))) for (const d of arr) L.push({ part: k, d });
  for (const [w, kind] of [[t.rear, 'rear'], [t.front, 'front']]) {
    const part = kind === 'rear' ? 'rearWheel' : 'frontWheel';
    for (const d of wheelRings(w, kind)) L.push({ part, d });
    L.push({ part, d: wheelSpin(w, kind) });
  }
  return L;
}

(async () => {
  const L = layers();
  const ov = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${L.map((l) => `<path d="${l.d}" fill="none" stroke="${COL[l.part]}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}<line x1="0" y1="${t.ground}" x2="${W}" y2="${t.ground}" stroke="#fff" stroke-dasharray="6 6"/></svg>`;
  const base = await sharp(src).flatten({ background: '#777' }).modulate({ brightness: 0.55 }).toBuffer();
  await sharp(base).composite([{ input: Buffer.from(ov) }]).png().toFile(path.join(outdir, 'overlay.png'));

  const LINE = 'rgba(238,233,223,0.85)';
  const wire = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<defs><filter id="g" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<radialGradient id="bg" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#0E1A17"/><stop offset="1" stop-color="#050708"/></radialGradient></defs>
<rect width="100%" height="100%" fill="url(#bg)"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#g)">${L.map((l) => {
    const c = l.part === 'headlight' && l.kind !== 'paint' ? '#7DEBFF' : l.part === 'tail' ? '#E3121B' : LINE;
    return `<path d="${l.d}" stroke="${c}" stroke-width="${c === LINE ? 1.5 : 2.4}"/>`;
  }).join('')}</g></svg>`;
  await sharp(Buffer.from(wire)).png().toFile(path.join(outdir, 'wire.png'));
  console.log('layers', L.length);
})();
