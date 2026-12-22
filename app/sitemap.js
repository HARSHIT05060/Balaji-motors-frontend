import { publicApi } from '@/services/publicApi';

export default async function sitemap() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const staticRoutes = [
    '',
    '/electric-vehicles',
    '/compare',
    '/batteries-accessories',
    '/technology',
    '/about',
    '/service-support',
    '/gallery',
    '/testimonials',
    '/blog',
    '/faqs',
    '/contact',
    '/book-test-ride',
    '/privacy-policy',
    '/terms-and-conditions',
    '/warranty-policy',
    '/delivery-policy'
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: path === '' ? 1 : 0.8
  }));

  try {
    const res = await publicApi.getSitemap();
    const { products = [], categories = [], blogs = [], pages = [] } = res.data || {};
    return [
      ...staticRoutes,
      ...products.map((p) => ({ url: `${siteUrl}/electric-vehicles/${p.slug}`, lastModified: p.updatedAt || new Date(), priority: 0.9 })),
      ...categories.map((c) => ({ url: `${siteUrl}/categories/${c.slug}`, lastModified: c.updatedAt || new Date(), priority: 0.8 })),
      ...blogs.map((b) => ({ url: `${siteUrl}/blog/${b.slug}`, lastModified: b.updatedAt || new Date(), priority: 0.7 })),
      ...pages.map((p) => ({ url: `${siteUrl}/pages/${p.slug}`, lastModified: p.updatedAt || new Date(), priority: 0.5 }))
    ];
  } catch (_) {
    return staticRoutes;
  }
}
