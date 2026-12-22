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

/** Battery chemistry, shortened for tight spaces ("Lead-acid / Li-ion"). */
export function batteryText(p, short = false) {
  const t = p?.keySpecs?.batteryType || '';
  return short ? t.replace(/Lithium-ion/g, 'Li-ion') : t;
}

export const chargeText = (p) => p?.keySpecs?.chargingTime || '';

export const configurations = (p) => [...(p?.configurations || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

export const brandName = (p) => p?.brand?.name || '';
