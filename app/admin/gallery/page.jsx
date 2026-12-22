'use client';
import SimpleCrudAdmin from '@/components/admin/SimpleCrudAdmin';
import { adminApi } from '@/services/adminApi';

export default function GalleryAdminPage() {
  return (
    <SimpleCrudAdmin
      title="Showroom Gallery"
      subtitle="Upload and organize showroom, delivery, and event photos"
      singularLabel="Gallery Image"
      api={adminApi.gallery}
      folder="gallery"
      emptyItem={{ title: '', caption: '', category: 'showroom', sortOrder: 0, isActive: true, image: { url: '', alt: '' } }}
      columns={[
        { label: 'Preview', key: 'image.url', type: 'image' },
        { label: 'Title', key: 'title' },
        { label: 'Category', key: 'category' },
        { label: 'Order', key: 'sortOrder' },
        { label: 'Status', key: 'isActive', type: 'status' }
      ]}
      fields={[
        { name: 'title', label: 'Title *', required: true },
        { name: 'caption', label: 'Caption' },
        { name: 'category', label: 'Category', type: 'select', options: ['showroom', 'delivery', 'customer_visits', 'vehicle_displays', 'details', 'on_the_road', 'team', 'events'] },
        { name: 'image', label: 'Image *', type: 'image' },
        { name: 'sortOrder', label: 'Sort Order', type: 'number' },
        { name: 'isActive', label: 'Active', type: 'checkbox' }
      ]}
    />
  );
}
