// Builds the Balaji EV asset set from Tunwal E-Motors' official product media.
const sharp = require('sharp'), fs = require('fs'), path = require('path');
// Download the source images first into ./raw, mirroring tunwal.com/images/... (list: the 'source' URLs in
// backend/seeds/data/tunwal-images.json). Then: node assets.js  (needs: npm i sharp)
const RAW = path.join(__dirname, 'raw');
const OUT = path.join(__dirname, '../../public/assets');
const SRC = 'https://www.tunwal.com/images/';
// [source (relative to /images), output name, kind, alt description]
const P = {
  'mini-lithino': [
    ['products/cutouts/mini-lithino.webp', 'studio', 'studio', 'three-quarter front view'],
    ['products/mini-lithino/g-1.webp', 'three-quarter-front', 'gallery', 'three-quarter front view'],
    ['products/mini-lithino/g-2.webp', 'front', 'gallery', 'front view']
  ],
  'alfa-lite': [
    ['hero/featured/alfa-lite.webp', 'studio', 'studio', 'three-quarter front view'],
    ['products/alfa-lite/g-1.webp', 'three-quarter-front', 'gallery', 'three-quarter front view'],
    ['products/alfa-lite/g-6.webp', 'side', 'gallery', 'side profile'],
    ['products/alfa-lite/g-7.webp', 'three-quarter-side', 'gallery', 'three-quarter side view'],
    ['products/alfa-lite/g-5.webp', 'front', 'gallery', 'front view'],
    ['products/alfa-lite/g-4.webp', 'headlight', 'detail', 'LED headlight'],
    ['products/alfa-lite/g-3.webp', 'front-cowl', 'detail', 'front cowl and indicators'],
    ['products/alfa-lite/g-8.webp', 'handlebar', 'detail', 'handlebar, mirrors and console'],
    ['products/alfa-lite/g-2.webp', 'tail-lamp', 'detail', 'tail lamp']
  ],
  'alfa-pro': [
    ['products/cutouts/alfa-pro.webp', 'studio', 'studio', 'three-quarter front view'],
    ['products/alfa-pro/g-1.webp', 'three-quarter-front', 'gallery', 'three-quarter front view'],
    ['products/alfa-pro/g-4.webp', 'side', 'gallery', 'side profile'],
    ['products/alfa-pro/g-7.webp', 'side-rack', 'gallery', 'side profile with rear rack'],
    ['products/alfa-pro/g-8.webp', 'three-quarter-alt', 'gallery', 'three-quarter view'],
    ['products/alfa-pro/g-9.webp', 'front', 'gallery', 'front view'],
    ['products/alfa-pro/g-3.webp', 'rear', 'gallery', 'rear view'],
    ['products/alfa-pro/g-6.webp', 'headlight', 'detail', 'LED headlight'],
    ['products/alfa-pro/g-5.webp', 'front-cowl', 'detail', 'front cowl and indicators'],
    ['products/alfa-pro/g-10.webp', 'handlebar', 'detail', 'handlebar, mirrors and console'],
    ['products/alfa-pro/g-2.webp', 'tail-lamp', 'detail', 'tail lamp']
  ],
  'lithino-pro': [
    ['hero/featured/lithino-pro.webp', 'studio', 'studio', 'three-quarter front view'],
    ['products/lithino-pro/g-1.webp', 'three-quarter-front', 'gallery', 'three-quarter front view'],
    ['products/lithino-pro/g-7.webp', 'side', 'gallery', 'side profile'],
    ['products/lithino-pro/g-8.webp', 'side-alt', 'gallery', 'side profile'],
    ['products/lithino-pro/g-3.webp', 'front', 'gallery', 'front view'],
    ['products/lithino-pro/g-2.webp', 'rear', 'gallery', 'rear view'],
    ['products/lithino-pro/g-6.webp', 'headlight', 'detail', 'LED headlight'],
    ['products/lithino-pro/g-5.webp', 'front-cowl', 'detail', 'front cowl and indicators'],
    ['products/lithino-pro/g-4.webp', 'tail-lamp', 'detail', 'tail lamp']
  ],
  'storm-xl': [
    ['hero/featured/storm-xl.webp', 'studio', 'studio', 'three-quarter front view'],
    ['products/storm-xl/g-1.webp', 'three-quarter-front', 'gallery', 'three-quarter front view'],
    ['products/storm-xl/g-6.webp', 'side', 'gallery', 'side profile'],
    ['products/storm-xl/g-7.webp', 'side-alt', 'gallery', 'side profile'],
    ['products/storm-xl/g-2.webp', 'three-quarter-alt', 'gallery', 'three-quarter view'],
    ['products/storm-xl/g-5.webp', 'front', 'gallery', 'front view'],
    ['products/storm-xl/g-4.webp', 'rear', 'gallery', 'rear view'],
    ['products/storm-xl/g-3.webp', 'handlebar', 'detail', 'handlebar, mirrors and console'],
    ['products/storm-xl/g-9.webp', 'headlight', 'detail', 'front cowl and headlight'],
    ['products/storm-xl/g-8.webp', 'tail-lamp', 'detail', 'tail lamp']
  ],
  'roma-n': [
    ['hero/featured/roma-n.webp', 'studio', 'studio', 'three-quarter front view'],
    ['products/roma-n/g-1.webp', 'three-quarter-front', 'gallery', 'three-quarter front view'],
    ['products/roma-n/g-2.webp', 'three-quarter-white', 'gallery', 'three-quarter view'],
    ['products/roma-n/g-5.webp', 'front', 'gallery', 'front view'],
    ['products/roma-n/g-4.webp', 'headlight', 'detail', 'headlight'],
    ['products/roma-n/g-3.webp', 'tail-lamp', 'detail', 'tail lamp']
  ],
  'storm-advance-1': [
    ['products/cutouts/storm-advance-1.webp', 'studio', 'studio', 'three-quarter front view'],
    ['products/storm-advance-1/g-1.webp', 'three-quarter-front', 'gallery', 'three-quarter front view']
  ],
  'storm-advance-2': [
    ['products/cutouts/storm-advance-2.webp', 'studio', 'studio', 'three-quarter front view'],
    ['products/storm-advance-2/g-1.webp', 'three-quarter-front', 'gallery', 'three-quarter front view']
  ],
  'e-boat': [
    ['products/cutouts/e-boat.webp', 'studio', 'studio', 'three-quarter front view'],
    ['products/e-boat/g-1.webp', 'three-quarter-front', 'gallery', 'three-quarter front view'],
    ['products/e-boat/g-2.webp', 'front', 'gallery', 'front view'],
    ['products/e-boat/g-4.webp', 'headlight', 'detail', 'LED headlamp'],
    ['products/e-boat/g-3.webp', 'tail-lamp', 'detail', 'tail lamp']
  ]
};
// Lifestyle photography from Tunwal's site. The scooters in these are not identified by
// model on the source, so they are only ever captioned generically ("Tunwal riders").
const LIFE = [
  ['real/life-friends-road.webp', 'tunwal-riders-country-road'],
  ['real/life-squad-rain.webp', 'tunwal-riders-monsoon'],
  ['real/life-rain-storm.webp', 'tunwal-rider-rain'],
  ['real/life-home-getaway.webp', 'tunwal-rider-home'],
  ['lifestyle/jungle-road-ride.webp', 'tunwal-rider-forest-road'],
  ['lifestyle/in-water-dual-back.webp', 'tunwal-riders-beach'],
  ['hero/hero-ride.jpg', 'tunwal-rider-highway']
];
const names = { 'mini-lithino': 'Mini Lithino', 'alfa-lite': 'Alfa Lite', 'alfa-pro': 'Alfa Pro', 'lithino-pro': 'Lithino Pro', 'storm-xl': 'Storm XL', 'roma-n': 'Roma N', 'storm-advance-1': 'Storm Advance 1', 'storm-advance-2': 'Storm Advance 2', 'e-boat': 'E-Boat' };
(async () => {
  const manifest = { generated: new Date().toISOString().slice(0, 10), source: 'Tunwal E-Motors Ltd — https://www.tunwal.com (official product media, used as authorised dealer)', products: {}, lifestyle: [] };
  for (const [slug, list] of Object.entries(P)) {
    const dir = path.join(OUT, 'products', slug); fs.mkdirSync(dir, { recursive: true });
    manifest.products[slug] = [];
    for (const [src, name, kind, desc] of list) {
      const file = `${slug}-${name}.webp`;
      let img = sharp(path.join(RAW, src));
      const meta = await img.metadata();
      if (kind === 'studio') img = img.trim({ threshold: 1 }).resize({ width: 1400, height: 1100, fit: 'inside', withoutEnlargement: true });
      else img = img.resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true });
      const info = await img.webp({ quality: kind === 'studio' ? 88 : 82, alphaQuality: 90, effort: 5 }).toFile(path.join(dir, file));
      manifest.products[slug].push({ url: `/assets/products/${slug}/${file}`, kind, alt: `Tunwal ${names[slug]} — ${desc}`, width: info.width, height: info.height, alpha: !!meta.hasAlpha, source: SRC + src });
    }
  }
  const ld = path.join(OUT, 'lifestyle'); fs.mkdirSync(ld, { recursive: true });
  for (const [src, name] of LIFE) {
    const info = await sharp(path.join(RAW, src)).resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(ld, name + '.webp'));
    manifest.lifestyle.push({ url: `/assets/lifestyle/${name}.webp`, width: info.width, height: info.height, source: SRC + src });
  }
  fs.writeFileSync(path.join(__dirname, '../../../backend/seeds/data/tunwal-images.json') /* backend repo checked out beside this one */, JSON.stringify(manifest, null, 1));
  console.log('done');
})();
