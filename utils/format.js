export function formatINR(amount, fallback = 'Price on Request') {
  if (amount === null || amount === undefined || amount === '' || Number.isNaN(Number(amount))) {
    return fallback;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(amount));
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * wa.me link for the showroom's WhatsApp number, or '' when no real number is set
 * (callers hide the button then — a placeholder number would reach nobody).
 */
export function getWhatsAppUrl(number, message = '') {
  const digits = String(number || '').replace(/\D/g, '');
  if (digits.length < 10 || /9876543210|1234567890|0123456789/.test(digits) || /(\d)\1{5,}/.test(digits)) return '';
  const encoded = encodeURIComponent(message || 'Hello Balaji EV Motors, I would like to enquire about your electric vehicles.');
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function availabilityLabel(status) {
  const map = {
    in_stock: 'In Stock',
    pre_order: 'Pre-Order',
    coming_soon: 'Coming Soon',
    out_of_stock: 'Out of Stock'
  };
  return map[status] || 'Enquire';
}

export function getProductMainImage(product, variant = null) {
  if (variant) {
    if (variant.mainImage?.url) return variant.mainImage.url;
    if (variant.images?.[0]?.url) return variant.images[0].url;
  }
  if (product?.images?.length) {
    const main = product.images.find((i) => i.type === 'main');
    return main?.url || product.images[0].url;
  }
  return '/images/scooter-silver.jpg';
}

export function getYoutubeEmbedUrl(url = '') {
  if (!url) return '';
  const match = String(url).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?/]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : url;
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
