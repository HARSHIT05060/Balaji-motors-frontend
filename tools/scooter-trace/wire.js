const sharp = require('../node_modules/sharp');
delete require.cache[require.resolve('./parts.js')];
const parts = require('./parts.js');
const sil = require('./sil.json');
const W = 1120, H = 978;
const col = { tail: '#E3121B', headlight: '#7DF3FF' };
let lines = `<path d="${sil.silhouette}" stroke="#F4EFE6" stroke-width="2"/>`;
for (const [k, arr] of Object.entries(parts)) for (const p of arr) lines += `<path d="${p}" stroke="${col[k] || '#E9E4DA'}" stroke-width="${k === 'tail' || k === 'headlight' ? 2.6 : 1.4}" opacity="${col[k] ? 1 : 0.8}"/>`;
const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><filter id="g" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<radialGradient id="bg" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#0F1F19"/><stop offset="1" stop-color="#05080A"/></radialGradient></defs>
<rect width="100%" height="100%" fill="url(#bg)"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#g)">${lines}</g></svg>`;
require('fs').writeFileSync('wire.svg', s);
sharp(Buffer.from(s)).png().toFile(process.argv[2] || 'wire.png');
