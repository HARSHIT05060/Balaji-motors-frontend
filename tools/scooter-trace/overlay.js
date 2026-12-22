const sharp = require('../node_modules/sharp');
delete require.cache[require.resolve('./parts.js')];
const parts = require('./parts.js');
const W = 1120, H = 978;
const col = { rearWheel: '#00E5FF', frontWheel: '#00E5FF', body: '#FF2BD6', seat: '#7A3CFF', front: '#00C853', handlebar: '#FF6D00', headlight: '#2962FF', tail: '#D50000' };
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">`;
for (const [k, arr] of Object.entries(parts)) for (const p of arr) s += `<path d="${p}" fill="none" stroke="${col[k]}" stroke-width="2.5" stroke-linecap="round"/>`;
s += '</svg>';
(async () => {
  const base = await sharp(require('path').join(__dirname, '../../public/images/scooter-pearl.jpg')).extract({ left: 170, top: 22, width: W, height: H }).modulate({ brightness: 0.75 }).toBuffer();
  await sharp(base).composite([{ input: Buffer.from(s) }]).toFile('ov.png');
  const tiles = { tl: [0, 0], tr: [500, 0], bl: [0, 460], br: [500, 460] };
  for (const [k, [x, y]] of Object.entries(tiles)) await sharp('ov.png').extract({ left: x, top: y, width: 620, height: 518 }).toFile(`ov-${k}.png`);
})();
