import AdminShell from '@/components/admin/AdminShell';
import ProductForm from '@/components/admin/ProductForm';

export default async function EditProductPage({ params }) {
  const { id } = await params;
  return (
    <AdminShell title="Edit Product" subtitle="Update specs, pricing, images, colour variants, and SEO">
      <ProductForm productId={id} />
    </AdminShell>
  );
}
