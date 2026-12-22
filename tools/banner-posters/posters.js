// Builds the homepage banner posters from the Tunwal studio cut-outs, in the site's
// studio style (dark green light, floor line, contact shadows). No text is baked in:
// the website lays the banner's heading and buttons over the empty side.
//
//   node tools/banner-posters/posters.js
//
// Output: public/assets/banners/<name>-{desktop,mobile}.webp
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '../..');
const PRODUCTS = path.join(ROOT, 'public/assets/products');
const OUT = path.join(ROOT, 'public/assets/banners');
fs.mkdirSync(OUT, { recursive: true });

// Vehicles: slug, centre x (0–1 of width), bottom y (0–1), height (0–1 of canvas height),
// brightness (back rows a little darker), z order (higher in front).
const POSTERS = {
  'tunwal-range': {
    desktop: [
      { slug: 'storm-xl', x: 0.6, y: 0.79, h: 0.42, b: 0.78, z: 1 },
      { slug: 'roma-n', x: 0.865, y: 0.79, h: 0.42, b: 0.78, z: 1 },
      { slug: 'lithino-pro', x: 0.735, y: 0.85, h: 0.57, b: 1, z: 2 }
    ],
    mobile: [
      { slug: 'storm-xl', x: 0.22, y: 0.4, h: 0.21, b: 0.78, z: 1 },
      { slug: 'roma-n', x: 0.78, y: 0.4, h: 0.21, b: 0.78, z: 1 },
      { slug: 'lithino-pro', x: 0.5, y: 0.44, h: 0.29, b: 1, z: 2 }
    ],
    light: 0.735
  },
  'tunwal-utility': {
    desktop: [
      { slug: 'storm-advance-1', x: 0.6, y: 0.79, h: 0.38, b: 0.78, z: 1 },
      { slug: 'e-boat', x: 0.865, y: 0.79, h: 0.42, b: 0.78, z: 1 },
      { slug: 'storm-advance-2', x: 0.74, y: 0.85, h: 0.5, b: 1, z: 2 }
    ],
    mobile: [
      { slug: 'storm-advance-1', x: 0.23, y: 0.4, h: 0.18, b: 0.78, z: 1 },
      { slug: 'e-boat', x: 0.78, y: 0.4, h: 0.21, b: 0.78, z: 1 },
      { slug: 'storm-advance-2', x: 0.5, y: 0.44, h: 0.25, b: 1, z: 2 }
    ],
    light: 0.74
  }
};

const SIZES = { desktop: [2400, 1200], mobile: [1080, 1500] };

// Lit studio: radial key light behind the vehicles, a soft light cone, floor and horizon.
function stageSvg(W, H, kind, lightX) {
  const floorY = kind === 'desktop' ? 0.66 : 0.37;
  const cx = kind === 'desktop' ? lightX : 0.5;
  const cy = kind === 'desktop' ? 0.42 : 0.24;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="key" cx="${cx}" cy="${cy}" r="${kind === 'desktop' ? 0.62 : 0.75}" gradientTransform="translate(${cx} ${cy}) scale(1 ${kind === 'desktop' ? 1.6 : 0.8}) translate(${-cx} ${-cy})">
      <stop offset="0" stop-color="#1F302C"/><stop offset="0.45" stop-color="#0D1517"/><stop offset="1" stop-color="#070B0C"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0C1314"/><stop offset="1" stop-color="#060909"/>
    </linearGradient>
    <linearGradient id="horizon" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${cx}" stop-color="#fff" stop-opacity="0.16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#087B45" stop-opacity="0.38"/><stop offset="1" stop-color="#087B45" stop-opacity="0"/></radialGradient>
    <radialGradient id="warm"><stop offset="0" stop-color="#D71920" stop-opacity="0.10"/><stop offset="1" stop-color="#D71920" stop-opacity="0"/></radialGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFF4DC" stop-opacity="0.10"/><stop offset="1" stop-color="#FFF4DC" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#key)"/>
  <polygon points="${W * cx - W * 0.05},0 ${W * cx + W * 0.05},0 ${W * cx + W * 0.24},${H * floorY} ${W * cx - W * 0.24},${H * floorY}" fill="url(#cone)"/>
  <ellipse cx="${W * 0.08}" cy="${H * 0.4}" rx="${W * 0.32}" ry="${H * 0.4}" fill="url(#warm)"/>
  <rect y="${H * floorY}" width="${W}" height="${H * (1 - floorY)}" fill="url(#floor)"/>
  <rect y="${H * floorY}" width="${W}" height="2" fill="url(#horizon)"/>
  <ellipse cx="${W * cx}" cy="${H * (floorY + 0.12)}" rx="${W * (kind === 'desktop' ? 0.26 : 0.5)}" ry="${H * 0.1}" fill="url(#glow)"/>
</svg>`);
}

async function vehicle(v, W, H) {
  const src = path.join(PRODUCTS, v.slug, `${v.slug}-studio.webp`);
  const h = Math.round(H * v.h);
  const img = await sharp(src).resize({ height: h }).modulate({ brightness: v.b }).png().toBuffer();
  const { width: w } = await sharp(img).metadata();
  const left = Math.round(W * v.x - w / 2);
  const top = Math.round(H * v.y - h);
  // contact shadow: a squashed, blurred ellipse under the wheels
  const sw = Math.round(w * 0.9), sh = Math.max(12, Math.round(h * 0.07));
  const shadow = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${sw + 80}" height="${sh + 80}"><ellipse cx="${(sw + 80) / 2}" cy="${(sh + 80) / 2}" rx="${sw / 2}" ry="${sh / 2}" fill="#000" fill-opacity="0.75"/></svg>`)).blur(Math.max(6, sh / 2.2)).png().toBuffer();
  return [
    { input: shadow, left: Math.round(W * v.x - (sw + 80) / 2), top: Math.round(H * v.y - (sh + 80) / 2 - sh * 0.15), z: v.z - 0.5 },
    { input: img, left, top, z: v.z }
  ];
}

(async () => {
  for (const [name, poster] of Object.entries(POSTERS)) {
    for (const kind of ['desktop', 'mobile']) {
      const [W, H] = SIZES[kind];
      const layers = (await Promise.all(poster[kind].map((v) => vehicle(v, W, H)))).flat().sort((a, b) => a.z - b.z);
      const file = path.join(OUT, `${name}-${kind}.webp`);
      await sharp(stageSvg(W, H, kind, poster.light))
        .composite(layers.map(({ input, left, top }) => ({ input, left, top })))
        .webp({ quality: 86 })
        .toFile(file);
      console.log(path.relative(ROOT, file), `${W}x${H}`, `${Math.round(fs.statSync(file).size / 1024)} KB`);
    }
  }
})().catch((e) => { console.error(e); process.exit(1); });
