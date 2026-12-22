import { apiRequest } from './api';

export const publicApi = {
  getHome: () => apiRequest('/public/home', { cache: 'no-store' }),
  getSettings: () => apiRequest('/public/settings', { cache: 'no-store' }),
  getBanners: (placement) => apiRequest(`/public/banners${placement ? `?placement=${placement}` : ''}`),
  getCategories: () => apiRequest('/public/categories'),
  getBrands: () => apiRequest('/public/brands'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const str = qs.toString();
    return apiRequest(`/public/products${str ? `?${str}` : ''}`);
  },
  getProductBySlug: (slug) => apiRequest(`/public/products/${encodeURIComponent(slug)}`),
  compareProducts: (slugs = []) => apiRequest(`/public/products/compare?slugs=${encodeURIComponent(slugs.join(','))}`),
  getPageBySlug: (slug) => apiRequest(`/public/pages/${encodeURIComponent(slug)}`),
  getTestimonials: () => apiRequest('/public/testimonials'),
  getGallery: (category) => apiRequest(`/public/gallery${category && category !== 'all' ? `?category=${category}` : ''}`),
  getFaqs: (category) => apiRequest(`/public/faqs${category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : ''}`),
  getFeatures: (group) => apiRequest(`/public/features${group ? `?group=${group}` : ''}`),
  getBlogs: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/public/blogs${qs ? `?${qs}` : ''}`);
  },
  getBlogBySlug: (slug) => apiRequest(`/public/blogs/${encodeURIComponent(slug)}`),
  getSitemap: () => apiRequest('/public/sitemap'),
  submitEnquiry: (payload) => apiRequest('/public/enquiries', { method: 'POST', body: payload }),
  submitContact: (payload) => apiRequest('/public/contact', { method: 'POST', body: payload }),
  submitTestRide: (payload) => apiRequest('/public/test-rides', { method: 'POST', body: payload })
};
