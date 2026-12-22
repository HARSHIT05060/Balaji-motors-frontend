'use client';
import SimpleCrudAdmin from '@/components/admin/SimpleCrudAdmin';
import { adminApi } from '@/services/adminApi';

export default function FeaturesAdminPage() {
  return (
    <SimpleCrudAdmin
      title="Homepage Features"
      subtitle="Manage Technology and Why Choose Us feature cards"
      singularLabel="Feature"
      api={adminApi.features}
      folder="features"
      emptyItem={{ group: 'technology', icon: 'zap', heading: '', description: '', sortOrder: 0, isActive: true, image: { url: '' } }}
      columns={[
        { label: 'Heading', key: 'heading' },
        { label: 'Group', key: 'group' },
        { label: 'Icon', key: 'icon' },
        { label: 'Order', key: 'sortOrder' },
        { label: 'Status', key: 'isActive', type: 'status' }
      ]}
      fields={[
        { name: 'group', label: 'Group', type: 'select', options: [{ value: 'technology', label: 'Technology' }, { value: 'why_choose_us', label: 'Why Choose Us' }, { value: 'service', label: 'Service' }] },
        { name: 'heading', label: 'Heading *', required: true },
        { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
        { name: 'icon', label: 'Icon Name', placeholder: 'zap, battery, gauge, wrench, shield-check, users, compass' },
        { name: 'image', label: 'Optional Image', type: 'image' },
        { name: 'sortOrder', label: 'Sort Order', type: 'number' },
        { name: 'isActive', label: 'Active', type: 'checkbox' }
      ]}
    />
  );
}
