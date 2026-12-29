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
// Phones and laptops crop the sides: keep vehicles inside x 0.23–0.87 (mobile) and 0.13–0.93 (desktop).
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
  'tunwal-three-wheelers': {
    desktop: [
      { slug: 'storm-advance-2', shot: 'three-quarter-front', x: 0.592, y: 0.765, h: 0.395, b: 1, z: 1 },
      { slug: 'storm-advance-1', shot: 'three-quarter-front', x: 0.792, y: 0.81, h: 0.395, b: 1, z: 2 }
    ],
    mobile: [
      { slug: 'storm-advance-2', shot: 'three-quarter-front', x: 0.398, y: 0.343, h: 0.205, b: 1, z: 1 },
      { slug: 'storm-advance-1', shot: 'three-quarter-front', x: 0.7, y: 0.363, h: 0.205, b: 1, z: 2 }
    ],
    light: 0.695
  }
};

// Where the tyres touch the ground (fractions of the trimmed cut-out: x, y, half-width), so
// three-wheelers get a shadow under each wheel. Others get one shadow across both wheels.
const WHEELS = {
  'storm-advance-1': [[0.125, 0.99, 0.1], [0.86, 0.885, 0.09]],
  'storm-advance-2': [[0.115, 0.99, 0.1], [0.915, 0.855, 0.075], [0.62, 0.8, 0.05]]
};

// Photo banners: crops of a lifestyle photo. On computers the scenery is mirrored
// out to the left (`extendLeft`), under the hero's dark text side, so the heading doesn't
// cover the riders, and shaded there so the join doesn't show. Values are fractions of the source photo.
const PHOTOS = {
  'tunwal-riders': {
    src: 'public/assets/lifestyle/tunwal-riders-country-road.webp',
    desktop: { left: 0, top: 0, width: 1, height: 1, extendLeft: 0.35 },
    mobile: { left: 0.485, top: 0.05, width: 0.42, height: 0.875 }
  }
};

const SIZES = { desktop: [2400, 1200], mobile: [1080, 1500] };

// Lit studio: radial key light behind the vehicles, a soft light cone, floor and horizon.
function stageSvg(W, H, kind, lightX) {
  const floorY = kind === 'desktop' ? 0.66 : 0.31;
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
    <filter id="soft" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="${W * 0.03}"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#key)"/>
  <polygon points="${W * cx - W * 0.05},0 ${W * cx + W * 0.05},0 ${W * cx + W * 0.24},${H * floorY} ${W * cx - W * 0.24},${H * floorY}" fill="url(#cone)" filter="url(#soft)"/>
  <ellipse cx="${W * 0.08}" cy="${H * 0.4}" rx="${W * 0.32}" ry="${H * 0.4}" fill="url(#warm)"/>
  <rect y="${H * floorY}" width="${W}" height="${H * (1 - floorY)}" fill="url(#floor)"/>
  <rect y="${H * floorY}" width="${W}" height="2" fill="url(#horizon)"/>
  <ellipse cx="${W * cx}" cy="${H * (floorY + 0.12)}" rx="${W * (kind === 'desktop' ? 0.26 : 0.5)}" ry="${H * 0.1}" fill="url(#glow)"/>
</svg>`);
}

async function vehicle(v, W, H) {
  const src = path.join(PRODUCTS, v.slug, `${v.slug}-${v.shot || 'studio'}.webp`);
  const h = Math.round(H * v.h);
  const cut = await sharp(src).trim({ background: '#0000', threshold: 10 }).toBuffer();
  const img = await sharp(cut).resize({ height: h }).modulate({ brightness: v.b }).png().toBuffer();
  const { width: w } = await sharp(img).metadata();
  const left = Math.round(W * v.x - w / 2);
  const top = Math.round(H * v.y - h);
  const wheels = WHEELS[v.slug];
  if (wheels) {
    const pad = 120;
    const at = ([x, y]) => [pad + x * w, pad + y * h];
    const [front, rear] = wheels.map(at);
    const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w + pad * 2}" height="${h + pad * 2}">${body}</svg>`);
    // soft shade under the body, then a tight dark patch under each tyre
    const body = await sharp(svg(`<polygon points="${front[0]},${front[1]} ${rear[0]},${rear[1]} ${pad + w * 0.62},${pad + h * 0.8} ${pad + w * 0.25},${pad + h * 0.84}" fill="#000" fill-opacity="0.8" stroke="#000" stroke-opacity="0.8" stroke-width="${h * 0.05}" stroke-linejoin="round"/>`)).blur(h * 0.03).png().toBuffer();
    const tyres = await sharp(svg(wheels.map((c) => `<ellipse cx="${at(c)[0]}" cy="${at(c)[1]}" rx="${c[2] * w}" ry="${h * 0.014}" fill="#000" fill-opacity="0.95"/>`).join(''))).blur(Math.max(2, h * 0.008)).png().toBuffer();
    return [
      { input: body, left: left - pad, top: top - pad, z: v.z - 0.5 },
      { input: tyres, left: left - pad, top: top - pad, z: v.z - 0.4 },
      { input: img, left, top, z: v.z }
    ];
  }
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
  for (const [name, photo] of Object.entries(PHOTOS)) {
    const src = path.join(ROOT, photo.src);
    const { width: w, height: h } = await sharp(src).metadata();
    for (const kind of ['desktop', 'mobile']) {
      const c = photo[kind];
      const file = path.join(OUT, `${name}-${kind}.webp`);
      const pad = Math.round(w * (c.extendLeft || 0));
      const crop = sharp(src)
        .extract({ left: Math.round(w * c.left), top: Math.round(h * c.top), width: Math.round(w * c.width), height: Math.round(h * c.height) })
        .extend({ left: pad, extendWith: 'mirror' });
      const { data, info } = await crop.png().toBuffer({ resolveWithObject: true });
      const shade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${info.width}" height="${info.height}">
  <defs><linearGradient id="s"><stop offset="0" stop-color="#070B0C" stop-opacity="0.97"/><stop offset="0.26" stop-color="#070B0C" stop-opacity="0.8"/><stop offset="0.46" stop-color="#070B0C" stop-opacity="0"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#s)"/></svg>`);
      await sharp(data).composite(pad ? [{ input: shade }] : []).webp({ quality: 86 }).toFile(file);
      console.log(path.relative(ROOT, file), `${Math.round(fs.statSync(file).size / 1024)} KB`);
    }
  }
})().catch((e) => { console.error(e); process.exit(1); });
