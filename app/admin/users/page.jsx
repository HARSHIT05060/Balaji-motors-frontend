'use client';
import SimpleCrudAdmin from '@/components/admin/SimpleCrudAdmin';
import { adminApi } from '@/services/adminApi';

export default function AdminUsersPage() {
  return (
    <SimpleCrudAdmin
      title="Admin Users"
      subtitle="Manage team access and role-based permissions"
      singularLabel="Admin User"
      api={adminApi.users}
      emptyItem={{ name: '', email: '', password: '', role: 'content_manager', phone: '', isActive: true }}
      columns={[
        { label: 'Name', key: 'name' },
        { label: 'Email', key: 'email' },
        { label: 'Role', key: 'role', render: (u) => String(u.role).replace(/_/g, ' ') },
        { label: 'Status', key: 'isActive', type: 'status' }
      ]}
      fields={[
        { name: 'name', label: 'Full Name *', required: true },
        { name: 'email', label: 'Email *', type: 'email', required: true },
        { name: 'password', label: 'Password (leave blank when editing to keep current)', type: 'password' },
        { name: 'role', label: 'Role', type: 'select', options: [
          { value: 'super_admin', label: 'Super Admin' },
          { value: 'admin', label: 'Admin' },
          { value: 'content_manager', label: 'Content Manager' },
          { value: 'enquiry_manager', label: 'Enquiry Manager' }
        ] },
        { name: 'phone', label: 'Phone' },
        { name: 'isActive', label: 'Active Account', type: 'checkbox' }
      ]}
    />
  );
}
