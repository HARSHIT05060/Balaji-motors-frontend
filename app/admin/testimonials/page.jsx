'use client';
import SimpleCrudAdmin from '@/components/admin/SimpleCrudAdmin';
import { adminApi } from '@/services/adminApi';

export default function TestimonialsAdminPage() {
  return (
    <SimpleCrudAdmin
      title="Testimonials"
      subtitle="Approve, edit, or add verified customer reviews"
      singularLabel="Testimonial"
      api={adminApi.testimonials}
      folder="testimonials"
      emptyItem={{ customerName: '', location: '', review: '', rating: 5, vehicleModel: '', status: 'approved', isDemoData: false, displayOrder: 0, photo: { url: '' } }}
      columns={[
        { label: 'Customer', key: 'customerName' },
        { label: 'Vehicle', key: 'vehicleModel' },
        { label: 'Rating', key: 'rating' },
        { label: 'Status', key: 'status', type: 'status' }
      ]}
      fields={[
        { name: 'customerName', label: 'Customer Name *', required: true },
        { name: 'location', label: 'Location / City' },
        { name: 'vehicleModel', label: 'Vehicle Model' },
        { name: 'rating', label: 'Rating (1–5)', type: 'number' },
        { name: 'review', label: 'Review Text *', type: 'textarea', required: true, rows: 3 },
        { name: 'photo', label: 'Customer Photo (optional)', type: 'image' },
        { name: 'status', label: 'Status', type: 'select', options: ['approved', 'pending', 'hidden'] },
        { name: 'isDemoData', label: 'Mark as Demo Placeholder', type: 'checkbox' },
        { name: 'displayOrder', label: 'Display Order', type: 'number' }
      ]}
    />
  );
}
