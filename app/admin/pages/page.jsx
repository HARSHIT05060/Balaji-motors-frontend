'use client';
import SimpleCrudAdmin from '@/components/admin/SimpleCrudAdmin';
import { adminApi } from '@/services/adminApi';

export default function PagesAdminPage() {
  return (
    <SimpleCrudAdmin
      title="Website Pages"
      subtitle="Edit About Us, Service & Support, policies, and custom pages"
      singularLabel="Page"
      api={adminApi.pages}
      folder="pages"
      emptyItem={{ title: '', slug: '', eyebrow: '', subtitle: '', content: '', status: 'published', heroImage: { url: '' }, seo: { title: '', description: '' } }}
      columns={[
        { label: 'Title', key: 'title' },
        { label: 'Slug', key: 'slug' },
        { label: 'Status', key: 'status', type: 'status' }
      ]}
      fields={[
        { name: 'title', label: 'Page Title *', required: true },
        { name: 'slug', label: 'Slug (e.g. about, privacy-policy)' },
        { name: 'eyebrow', label: 'Eyebrow' },
        { name: 'subtitle', label: 'Subtitle' },
        { name: 'heroImage', label: 'Hero Image', type: 'image' },
        { name: 'content', label: 'Page Content', type: 'textarea', rows: 8 },
        { name: 'seo.title', label: 'SEO Title' },
        { name: 'seo.description', label: 'SEO Meta Description', type: 'textarea', rows: 2 },
        { name: 'status', label: 'Status', type: 'select', options: ['published', 'draft'] }
      ]}
    />
  );
}
