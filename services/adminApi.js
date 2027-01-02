import { apiRequest, getStoredToken } from './api';

const makeResource = (path) => ({
  list: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const str = qs.toString();
    return apiRequest(`/admin/${path}${str ? `?${str}` : ''}`, { includeAuth: true });
  },
  get: (id) => apiRequest(`/admin/${path}/${id}`, { includeAuth: true }),
  create: (body) => apiRequest(`/admin/${path}`, { method: 'POST', body, includeAuth: true }),
  update: (id, body) => apiRequest(`/admin/${path}/${id}`, { method: 'PUT', body, includeAuth: true }),
  remove: (id) => apiRequest(`/admin/${path}/${id}`, { method: 'DELETE', includeAuth: true }),
  reorder: (items, orderField) => apiRequest(`/admin/${path}/reorder`, { method: 'PUT', body: { items, orderField }, includeAuth: true })
});

export const adminApi = {
  // Auth
  login: (credentials) => apiRequest('/admin/auth/login', { method: 'POST', body: credentials }),
  logout: () => apiRequest('/admin/auth/logout', { method: 'POST', includeAuth: true }),
  me: () => apiRequest('/admin/auth/me', { includeAuth: true }),
  dashboard: () => apiRequest('/admin/dashboard', { includeAuth: true }),

  // Core CMS Resources
  products: {
    ...makeResource('products'),
    bulkStatus: (ids, status) => apiRequest('/admin/products/bulk-status', { method: 'PUT', body: { ids, status }, includeAuth: true })
  },
  variants: {
    listAll: (product) => apiRequest(`/admin/variants${product ? `?product=${product}` : ''}`, { includeAuth: true }),
    listByProduct: (productId) => apiRequest(`/admin/products/${productId}/variants`, { includeAuth: true }),
    create: (productId, body) => apiRequest(`/admin/products/${productId}/variants`, { method: 'POST', body, includeAuth: true }),
    update: (id, body) => apiRequest(`/admin/variants/${id}`, { method: 'PUT', body, includeAuth: true }),
    remove: (id) => apiRequest(`/admin/variants/${id}`, { method: 'DELETE', includeAuth: true })
  },
  categories: makeResource('categories'),
  brands: makeResource('brands'),
  banners: makeResource('banners'),
  homepageSections: makeResource('homepage-sections'),
  features: makeResource('features'),
  testimonials: makeResource('testimonials'),
  gallery: {
    ...makeResource('gallery'),
    upload: (file, { category, title = '' }) => {
      const fd = new FormData();
      fd.append('category', category);
      fd.append('title', title);
      fd.append('files', file);
      return apiRequest('/admin/gallery/upload', { method: 'POST', body: fd, isFormData: true, includeAuth: true });
    },
    bulkUpdate: (ids, changes) => apiRequest('/admin/gallery/bulk-update', { method: 'PUT', body: { ids, ...changes }, includeAuth: true }),
    bulkRemove: (ids) => apiRequest('/admin/gallery/bulk-delete', { method: 'POST', body: { ids }, includeAuth: true })
  },
  faqs: makeResource('faqs'),
  blogs: makeResource('blogs'),
  blogCategories: makeResource('blog-categories'),
  pages: makeResource('pages'),
  enquiries: {
    ...makeResource('enquiries'),
    exportCsvUrl: () => {
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      return `${base}/admin/enquiries/export`;
    },
    downloadCsv: async () => {
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const token = getStoredToken();
      const res = await fetch(`${base}/admin/enquiries/export`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error('CSV export failed');
      return res.blob();
    }
  },
  bookings: makeResource('bookings'),
  dealerEnquiries: {
    ...makeResource('dealer-enquiries'),
    downloadCsv: async (params = {}) => {
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const token = getStoredToken();
      const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
      const res = await fetch(`${base}/admin/dealer-enquiries/export${qs ? `?${qs}` : ''}`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error('CSV export failed');
      return res.blob();
    }
  },
  media: {
    list: (params = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
      });
      return apiRequest(`/admin/media${qs.toString() ? `?${qs.toString()}` : ''}`, { includeAuth: true });
    },
    upload: (files, folder = 'general', alt = '') => {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('files', f));
      fd.append('folder', folder);
      fd.append('alt', alt);
      return apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true, includeAuth: true });
    },
    update: (id, body) => apiRequest(`/admin/media/${id}`, { method: 'PUT', body, includeAuth: true }),
    remove: (id, force = false) => apiRequest(`/admin/media/${id}${force ? '?force=true' : ''}`, { method: 'DELETE', includeAuth: true })
  },
  navigation: {
    list: () => apiRequest('/admin/navigation', { includeAuth: true }),
    save: (location, body) => apiRequest(`/admin/navigation/${location}`, { method: 'PUT', body, includeAuth: true })
  },
  settings: {
    get: () => apiRequest('/admin/settings', { includeAuth: true }),
    update: (body) => apiRequest('/admin/settings', { method: 'PUT', body, includeAuth: true })
  },
  users: makeResource('users'),
  activityLogs: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/admin/activity-logs${qs ? `?${qs}` : ''}`, { includeAuth: true });
  }
};
