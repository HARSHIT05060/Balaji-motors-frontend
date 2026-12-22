'use client';
import SimpleCrudAdmin from '@/components/admin/SimpleCrudAdmin';
import { adminApi } from '@/services/adminApi';

export default function FaqsAdminPage() {
  return (
    <SimpleCrudAdmin
      title="FAQs"
      subtitle="Manage frequently asked questions shown on the homepage and FAQ page"
      singularLabel="FAQ"
      api={adminApi.faqs}
      emptyItem={{ question: '', answer: '', category: 'General', sortOrder: 0, isActive: true }}
      columns={[
        { label: 'Question', key: 'question' },
        { label: 'Category', key: 'category' },
        { label: 'Order', key: 'sortOrder' },
        { label: 'Status', key: 'isActive', type: 'status' }
      ]}
      fields={[
        { name: 'question', label: 'Question *', required: true },
        { name: 'answer', label: 'Answer *', type: 'textarea', required: true, rows: 4 },
        { name: 'category', label: 'Category', placeholder: 'General, Charging, Test Ride, Service, Pricing' },
        { name: 'sortOrder', label: 'Sort Order', type: 'number' },
        { name: 'isActive', label: 'Active', type: 'checkbox' }
      ]}
    />
  );
}
