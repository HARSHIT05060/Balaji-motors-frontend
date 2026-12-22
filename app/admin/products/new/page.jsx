import AdminShell from '@/components/admin/AdminShell';
import ProductForm from '@/components/admin/ProductForm';

export default function NewProductPage() {
  return (
    <AdminShell title="Add New Product" subtitle="Create a vehicle, battery, or accessory with variants and SEO">
      <ProductForm />
    </AdminShell>
  );
}
