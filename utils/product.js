// Read helpers for product records (one place for how a product is presented).
import { formatINR } from './format';

/** Main (studio) image, else the first image. */
export function mainImage(p) {
  const imgs = p?.images || [];
  return (imgs.find((i) => i.type === 'main') || imgs[0])?.url || '';
}

/** Product photography from the manufacturer is shot as transparent cut-outs. */
export const isCutout = (url = '') => url.startsWith('/assets/products/');

export const priceFrom = (p) => p?.pricing?.startingPrice || p?.pricing?.exShowroomPrice || p?.pricing?.offerPrice || p?.pricing?.regularPrice || null;

/** False while the website hides prices (the public API then sends none). */
export const hasPrice = (p) => !!priceFrom(p);

export function priceText(p, fallback = 'Price on request') {
  const v = priceFrom(p);
  return v ? formatINR(v) : fallback;
}

/** "Ex-showroom, from" when there are several builds. */
export const priceLabel = (p) => p?.pricing?.priceLabel || 'Ex-showroom';

export function rangeText(p) {
  const ks = p?.keySpecs || {};
  if (ks.rangeLabel) return ks.rangeLabel;
  return ks.rangeKm ? `${ks.rangeKm} km` : '';
}

export const speedText = (p) => (p?.keySpecs?.maxSpeed ? `${p.keySpecs.maxSpeed} km/h` : '');

/** Battery chemistry, e.g. "Lead-acid". */
export function batteryText(p) {
  const t = p?.keySpecs?.batteryType || '';
  return t;
}

export const chargeText = (p) => p?.keySpecs?.chargingTime || '';

export const configurations = (p) => [...(p?.configurations || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

export const brandName = (p) => p?.brand?.name || '';

/**
 * Colour options (ProductVariant records, Admin → Variants), each with the photos to show
 * for it. A colour without its own photos uses the product's photos (the default finish).
 */
export function colours(p) {
  const base = [...(p?.images || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  return (p?.variants || [])
    .filter((v) => v && v.status !== 'inactive' && v.color?.name)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .map((v) => {
      const own = [v.mainImage, ...[...(v.images || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))]
        .filter((i) => i?.url)
        .filter((i, k, all) => all.findIndex((j) => j.url === i.url) === k)
        .map((i) => ({ url: i.url, alt: i.alt || `Tunwal ${p.name} in ${v.color.name}`, type: 'main' }));
      return { id: v._id || v.sku, name: v.color.name, hex: v.color.hex || '#101719', images: own.length ? own : base, own: own.length > 0 };
    });
}
