// Shared SEO helpers: page metadata (canonical, Open Graph, Twitter) and schema.org
// JSON-LD for search engines (SEO), answer engines (AEO: FAQ/HowTo-style Q&A) and
// generative engines (GEO: clear entities — dealer, brand, products, facts).
import { SHOWROOM_ADDRESS, SHOWROOM_COORDS, instagramUrl, showroomMapsUrl } from './brand';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const SITE_NAME = 'Balaji EV Motors';
export const DEFAULT_IMAGE = '/assets/banners/tunwal-range-desktop.webp';

// Site paths get the site's address; a stored localhost address (saved from a developer
// machine) is moved onto the live address too.
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/|$)/;
export const absolute = (url = '') => {
  if (!url) return '';
  const u = url.replace(LOCAL_ORIGIN, '');
  return /^https?:\/\//.test(u) ? u : `${SITE_URL}${u.startsWith('/') ? '' : '/'}${u}`;
};

// Metadata for one page. `path` is the canonical path, e.g. '/electric-vehicles'.
export function pageMeta({ title, description, path = '/', image, type = 'website', keywords } = {}) {
  const img = absolute(image || DEFAULT_IMAGE);
  return {
    ...(title && { title }),
    ...(description && { description }),
    ...(keywords?.length && { keywords }),
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: SITE_NAME,
      locale: 'en_IN',
      ...(title && { title: `${title} | ${SITE_NAME}` }),
      ...(description && { description }),
      images: [{ url: img }]
    },
    twitter: {
      card: 'summary_large_image',
      ...(title && { title: `${title} | ${SITE_NAME}` }),
      ...(description && { description }),
      images: [img]
    }
  };
}

// ---- business details -----------------------------------------------------
// Placeholder values (seeded "update in Admin" text, bare social homepages) must never
// reach search engines as facts about the business.
const looksPlaceholder = (v = '') => !v || /update|example|placeholder|xxxx|lorem/i.test(String(v));
// dummy numbers such as 98765 43210, 1234567890 or 9999999999
const fakePhone = (v = '') => {
  const d = String(v).replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  return d.length < 10 || /9876543210|1234567890|0123456789/.test(d) || /(\d)\1{5,}/.test(d);
};
const realSocial = (url = '') => /^https?:\/\/(www\.)?[^/]+\.[a-z]+\/[^/\s]+/i.test(url); // needs a profile path

export function businessFacts(settings = {}) {
  const phone = settings.contactPhone || settings.phone;
  const altPhone = settings.alternatePhone;
  const email = settings.contactEmail || settings.email;
  const address = settings.address;
  const social = { ...(settings.social || settings.socialLinks), instagram: instagramUrl(settings) };
  return {
    name: settings.businessName || SITE_NAME,
    phone: looksPlaceholder(phone) || fakePhone(phone) ? '' : phone,
    phones: [phone, altPhone].filter((p) => p && !looksPlaceholder(p) && !fakePhone(p)),
    email: looksPlaceholder(email) ? '' : email,
    address: looksPlaceholder(address) ? '' : address,
    sameAs: Object.values(social).filter(realSocial),
    logo: absolute(settings.logo?.url || '/images/brand/logo.png')
  };
}

export function organizationJsonLd(settings = {}) {
  const b = businessFacts(settings);
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    '@id': `${SITE_URL}/#dealer`,
    name: b.name,
    url: SITE_URL,
    logo: b.logo,
    image: absolute(DEFAULT_IMAGE),
    description: settings.seo?.defaultDescription || 'Official distributor of Tunwal E-Motors Limited for South Gujarat — electric scooters and three-wheelers in Surat.',
    brand: { '@type': 'Brand', name: 'Tunwal E-Motors' },
    knowsAbout: ['Electric scooters', 'Electric three-wheelers', 'Low-speed electric vehicles', 'EV batteries and charging', 'EV servicing'],
    ...(b.phone && { telephone: b.phone }),
    ...(b.email && { email: b.email }),
    ...(b.address && { address: { '@type': 'PostalAddress', streetAddress: b.address, addressLocality: 'Surat', addressRegion: 'Gujarat', postalCode: (b.address.match(/\b\d{6}\b/) || [])[0], addressCountry: 'IN' } }),
    // the map position belongs to this address only
    ...(b.address === SHOWROOM_ADDRESS && { geo: { '@type': 'GeoCoordinates', latitude: SHOWROOM_COORDS.lat, longitude: SHOWROOM_COORDS.lng }, hasMap: showroomMapsUrl(settings) }),
    ...(b.sameAs.length && { sameAs: b.sameAs })
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'en-IN',
    publisher: { '@id': `${SITE_URL}/#dealer` }
  };
}

export function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absolute(it.path)
    }))
  };
}

// FAQ answers as plain text (answer engines quote these directly)
const plain = (html = '') => String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
export function faqJsonLd(faqs = []) {
  const list = faqs.filter((f) => f?.question && f?.answer);
  if (!list.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: list.map((f) => ({ '@type': 'Question', name: plain(f.question), acceptedAnswer: { '@type': 'Answer', text: plain(f.answer) } }))
  };
}

export function itemListJsonLd(products = [], name) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    ...(name && { name }),
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: absolute(`/electric-vehicles/${p.slug}`),
      name: `Tunwal ${p.name}`
    }))
  };
}
