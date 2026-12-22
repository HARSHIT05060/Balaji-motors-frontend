'use client';
import SimpleCrudAdmin from '@/components/admin/SimpleCrudAdmin';
import { adminApi } from '@/services/adminApi';

export default function BrandsAdminPage() {
  return (
    <SimpleCrudAdmin
      title="Brands"
      subtitle="Manage EV manufacturers and dealership brands"
      singularLabel="Brand"
      api={adminApi.brands}
      folder="brands"
      emptyItem={{ name: '', slug: '', description: '', websiteUrl: '', isActive: true, logo: { url: '' } }}
      columns={[
        { label: 'Logo', key: 'logo.url', type: 'image' },
        { label: 'Brand Name', key: 'name' },
        { label: 'Slug', key: 'slug' },
        { label: 'Status', key: 'isActive', type: 'status' }
      ]}
      fields={[
        { name: 'name', label: 'Brand Name *', required: true },
        { name: 'slug', label: 'Slug (auto if blank)' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 2 },
        { name: 'websiteUrl', label: 'Website URL' },
        { name: 'logo', label: 'Brand Logo', type: 'image' },
        { name: 'isActive', label: 'Active', type: 'checkbox' }
      ]}
    />
  );
}
