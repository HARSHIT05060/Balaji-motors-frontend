import { apiRequest } from './api';

// Public content is cached by the website and refreshed (a) when Admin saves anything —
// the backend calls /api/revalidate, which clears the 'cms' tag — and (b) at most every
// 5 minutes as a fallback. Pages therefore render from cache instead of waiting for the
// database on every visit.
export const CMS_TAG = 'cms';
const CACHED = { next: { revalidate: 300, tags: [CMS_TAG] } };
const get = (endpoint) => apiRequest(endpoint, CACHED);

export const publicApi = {
  getHome: () => get('/public/home'),
  getSettings: () => get('/public/settings'),
  getBanners: (placement) => get(`/public/banners${placement ? `?placement=${placement}` : ''}`),
  getCategories: () => get('/public/categories'),
  getBrands: () => get('/public/brands'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const str = qs.toString();
    return get(`/public/products${str ? `?${str}` : ''}`);
  },
  getProductBySlug: (slug) => get(`/public/products/${encodeURIComponent(slug)}`),
  compareProducts: (slugs = []) => get(`/public/products/compare?slugs=${encodeURIComponent(slugs.join(','))}`),
  getPageBySlug: (slug) => get(`/public/pages/${encodeURIComponent(slug)}`),
  getTestimonials: () => get('/public/testimonials'),
  getGallery: (category) => get(`/public/gallery${category && category !== 'all' ? `?category=${category}` : ''}`),
  getFaqs: (category) => get(`/public/faqs${category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : ''}`),
  getFeatures: (group) => get(`/public/features${group ? `?group=${group}` : ''}`),
  getBlogs: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/public/blogs${qs ? `?${qs}` : ''}`);
  },
  getBlogBySlug: (slug) => get(`/public/blogs/${encodeURIComponent(slug)}`),
  getSitemap: () => get('/public/sitemap'),
  submitEnquiry: (payload) => apiRequest('/public/enquiries', { method: 'POST', body: payload }),
  submitContact: (payload) => apiRequest('/public/contact', { method: 'POST', body: payload }),
  submitTestRide: (payload) => apiRequest('/public/test-rides', { method: 'POST', body: payload }),
  submitDealerEnquiry: (payload) => apiRequest('/public/dealer-enquiries', { method: 'POST', body: payload })
};
