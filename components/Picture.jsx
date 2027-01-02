import manifest from '@/lib/image-manifest.json';

/**
 * <img> that serves the responsive AVIF / WebP copies made by tools/image-variants
 * (browsers pick AVIF, else WebP, at the width `sizes` asks for). Photos uploaded in Admin
 * are resized by the API on request (/uploads/...?w=640, see backend/config/storage.js).
 * Anything else (external URLs, SVGs) renders as a plain <img>.
 *
 * `sizes` should describe how wide the image is drawn, e.g. "(min-width: 1024px) 33vw, 100vw".
 * Width and height come from the manifest so the browser reserves space (no layout shift).
 */
const variantBase = (src) => `/_img${src.replace(/\.[a-z]+$/i, '')}`;

export function pictureSources(src) {
  const m = src && manifest[src.split('?')[0]];
  if (!m) return null;
  const base = variantBase(src.split('?')[0]);
  const set = (ext) => m.widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');
  return { avif: set('avif'), webp: set('webp'), width: m.w, height: m.h, largestWebp: `${base}-${m.w}.webp` };
}

// Widths the API makes (WIDTHS in backend/utils/imageOptimizer.js). The original is at most 2400 px.
const UPLOAD_WIDTHS = [320, 640, 960, 1600];
const isUploadedPhoto = (src = '') => /^\/uploads\/[^?]+\.(jpe?g|png|webp)$/i.test(src);
/** A small copy of an uploaded photo, e.g. for thumbnails; other images are returned as they are. */
export const uploadAt = (src, w) => (isUploadedPhoto(src) ? `${src}?w=${w}` : src);
const uploadSet = (src, natural) => {
  const widths = natural ? UPLOAD_WIDTHS.filter((w) => w < natural) : UPLOAD_WIDTHS;
  return [...widths.map((w) => `${src}?w=${w} ${w}w`), ...(natural ? [`${src} ${natural}w`] : [])].join(', ');
};

export default function Picture({ src, alt = '', sizes = '100vw', className = '', loading, fetchPriority, decoding = 'async', draggable, style, width, height, ...rest }) {
  if (!src) return null;
  const s = pictureSources(src);
  const upload = !s && isUploadedPhoto(src) ? uploadSet(src, Number(width) || 0) : undefined;
  const img = (
    <img
      src={s ? s.largestWebp : src}
      srcSet={s ? s.webp : upload}
      sizes={s || upload ? sizes : undefined}
      width={width || s?.width}
      height={height || s?.height}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding={decoding}
      draggable={draggable}
      className={className}
      style={style}
      {...rest}
    />
  );
  if (!s) return img;
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={s.avif} sizes={sizes} />
      {img}
    </picture>
  );
}

/**
 * Warm the cache with the copy a <Picture sizes={sizes}> would pick, once the browser is
 * idle so it never competes with the first paint. A preload link with type="image/avif"
 * is used: the browser picks the width from imagesizes and skips it if it has no AVIF.
 */
const preloaded = new Set();
export function preloadPicture(src, sizes = '100vw') {
  if (typeof window === 'undefined' || !src || preloaded.has(src)) return;
  preloaded.add(src);
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
  idle(() => {
    const s = pictureSources(src);
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    if (s) {
      link.type = 'image/avif';
      link.setAttribute('imagesrcset', s.avif);
      link.setAttribute('imagesizes', sizes);
    } else if (isUploadedPhoto(src)) {
      link.setAttribute('imagesrcset', uploadSet(src, 0));
      link.setAttribute('imagesizes', sizes);
    } else {
      link.href = src;
    }
    document.head.appendChild(link);
  });
}
