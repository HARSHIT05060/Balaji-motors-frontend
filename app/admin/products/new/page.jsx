import AdminShell from '@/components/admin/AdminShell';
import ProductForm from '@/components/admin/ProductForm';

export default function NewProductPage() {
  return (
    <AdminShell title="Add New Product" subtitle="Create a vehicle, battery, or accessory — search listing (SEO) is created automatically">
      <ProductForm />
    </AdminShell>
  );
}
