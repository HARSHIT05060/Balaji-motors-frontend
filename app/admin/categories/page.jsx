'use client';
import SimpleCrudAdmin from '@/components/admin/SimpleCrudAdmin';
import { adminApi } from '@/services/adminApi';

export default function CategoriesAdminPage() {
  return (
    <SimpleCrudAdmin
      title="Categories"
      subtitle="Manage vehicle and product categories displayed across the site"
      singularLabel="Category"
      api={adminApi.categories}
      folder="categories"
      emptyItem={{ name: '', slug: '', description: '', displayOrder: 0, showWhenEmpty: false, isActive: true, image: { url: '', alt: '' } }}
      columns={[
        { label: 'Image', key: 'image.url', type: 'image' },
        { label: 'Name', key: 'name' },
        { label: 'Slug', key: 'slug' },
        { label: 'Order', key: 'displayOrder' },
        { label: 'Status', key: 'isActive', type: 'status' }
      ]}
      fields={[
        { name: 'name', label: 'Category Name *', required: true },
        { name: 'slug', label: 'Slug (auto if blank)' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 2 },
        { name: 'displayOrder', label: 'Display Order', type: 'number' },
        { name: 'image', label: 'Category Image', type: 'image' },
        { name: 'showWhenEmpty', label: 'Show on website even if no published products exist', type: 'checkbox' },
        { name: 'isActive', label: 'Active', type: 'checkbox' }
      ]}
    />
  );
}
