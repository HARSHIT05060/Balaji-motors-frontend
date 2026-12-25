/**
 * Responsive AVIF + WebP copies of every image the site ships in public/assets and
 * public/images/brand. The site runs with `images.unoptimized` (no image server), so the
 * sizes are made here once:
 *
 *   public/assets/products/x/y.webp  →  public/_img/assets/products/x/y-480.avif
 *                                        public/_img/assets/products/x/y-480.webp  … per width
 *
 * and lib/image-manifest.json records each source's size and the widths made.
 * components/Picture.jsx reads the manifest and serves AVIF, then WebP, at the width the
 * screen needs. Originals are untouched (Admin and the database keep pointing at them).
 *
 * Run after adding or changing images:  node tools/image-variants/build.js
 * Unchanged images are skipped (source size + mtime are checked).
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const PUBLIC = path.join(__dirname, '../../public');
const OUT = path.join(PUBLIC, '_img');
const MANIFEST = path.join(__dirname, '../../lib/image-manifest.json');
// build bookkeeping (source size + mtime), kept out of the manifest the pages import
const STAMPS = path.join(__dirname, 'stamps.json');
const ROOTS = ['assets', 'images/brand'];
const WIDTHS = [320, 480, 640, 828, 1080, 1440, 1920];
const AVIF = { quality: 52, effort: 6 };
const WEBP = { quality: 76, effort: 5, smartSubsample: true };

const walk = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
    : [];

async function run() {
  const old = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
  const oldStamps = fs.existsSync(STAMPS) ? JSON.parse(fs.readFileSync(STAMPS, 'utf8')) : {};
  const manifest = {};
  const stamps = {};
  let made = 0;
  let skipped = 0;
  let before = 0;
  let after = 0;

  const files = ROOTS.flatMap((r) => walk(path.join(PUBLIC, r))).filter((f) => /\.(webp|png|jpe?g)$/i.test(f));
  for (const file of files) {
    const rel = '/' + path.relative(PUBLIC, file).split(path.sep).join('/');
    const stat = fs.statSync(file);
    const stamp = `${stat.size}-${Math.round(stat.mtimeMs)}`;
    const meta = await sharp(file).metadata();
    const w = meta.width;
    const h = meta.height;
    // widths below the original, plus the original width itself
    const widths = [...WIDTHS.filter((x) => x < w * 0.92), w].filter((x, i, a) => a.indexOf(x) === i);
    const base = path.join(OUT, rel.replace(/\.[a-z]+$/i, ''));
    const outputs = widths.flatMap((x) => [`${base}-${x}.avif`, `${base}-${x}.webp`]);

    const prev = old[rel];
    if (prev && oldStamps[rel] === stamp && outputs.every((o) => fs.existsSync(o))) {
      manifest[rel] = prev;
      stamps[rel] = stamp;
      skipped++;
      continue;
    }

    fs.mkdirSync(path.dirname(base), { recursive: true });
    for (const x of widths) {
      const img = () => sharp(file).resize({ width: x, withoutEnlargement: true });
      await img().avif(AVIF).toFile(`${base}-${x}.avif`);
      await img().webp(WEBP).toFile(`${base}-${x}.webp`);
    }
    before += stat.size;
    after += fs.statSync(`${base}-${w}.avif`).size;
    manifest[rel] = { w, h, widths };
    stamps[rel] = stamp;
    made++;
  }

  // drop variants of images that no longer exist
  for (const rel of Object.keys(old)) {
    if (manifest[rel]) continue;
    const base = path.join(OUT, rel.replace(/\.[a-z]+$/i, ''));
    for (const x of old[rel].widths || []) for (const ext of ['avif', 'webp']) fs.rmSync(`${base}-${x}.${ext}`, { force: true });
  }

  const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
  fs.writeFileSync(MANIFEST, JSON.stringify(sorted) + '\n');
  fs.writeFileSync(STAMPS, JSON.stringify(Object.fromEntries(Object.keys(stamps).sort().map((k) => [k, stamps[k]])), null, 1) + '\n');
  console.log(`${made} images processed, ${skipped} unchanged.`);
  if (made) console.log(`Full-width AVIF: ${Math.round(after / 1024)} KB vs ${Math.round(before / 1024)} KB originals (${Math.round((1 - after / before) * 100)}% smaller).`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
