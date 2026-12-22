'use client';
import SimpleCrudAdmin from '@/components/admin/SimpleCrudAdmin';
import { adminApi } from '@/services/adminApi';

export default function BlogsAdminPage() {
  return (
    <SimpleCrudAdmin
      title="Blog Management"
      subtitle="Publish EV guides, news, and maintenance articles"
      singularLabel="Blog Post"
      api={adminApi.blogs}
      folder="blogs"
      emptyItem={{ title: '', slug: '', excerpt: '', content: '', authorName: 'Balaji EV Editorial', readTime: '4 min read', status: 'published', featuredImage: { url: '' } }}
      columns={[
        { label: 'Image', key: 'featuredImage.url', type: 'image' },
        { label: 'Title', key: 'title' },
        { label: 'Author', key: 'authorName' },
        { label: 'Status', key: 'status', type: 'status' }
      ]}
      fields={[
        { name: 'title', label: 'Article Title *', required: true },
        { name: 'slug', label: 'Slug (auto if blank)' },
        { name: 'authorName', label: 'Author Name' },
        { name: 'readTime', label: 'Read Time (e.g. 4 min read)' },
        { name: 'excerpt', label: 'Excerpt', type: 'textarea', rows: 2 },
        { name: 'featuredImage', label: 'Featured Image', type: 'image' },
        { name: 'content', label: 'Content *', type: 'textarea', required: true, rows: 10 },
        { name: 'status', label: 'Status', type: 'select', options: ['published', 'draft'] }
      ]}
    />
  );
}
