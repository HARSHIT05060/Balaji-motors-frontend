import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { publicApi } from '@/services/publicApi';
import VehicleCatalogClient from '@/components/VehicleCatalogClient';

export const dynamic = 'force-dynamic';

async function load(slug) {
  try {
    const [pRes, cRes] = await Promise.all([publicApi.getProducts({ productType: 'vehicle', limit: 60 }), publicApi.getCategories()]);
    const categories = cRes.data || [];
    return { products: pRes.data || [], categories, current: categories.find((c) => c.slug === slug) };
  } catch (_) {
    return { products: [], categories: [], current: null };
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { current } = await load(slug);
  return current ? { title: current.seo?.title || `Tunwal ${current.name}`, description: current.seo?.description || current.description } : { title: 'Category' };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const { products, categories, current } = await load(slug);
  if (!current) notFound();

  return (
    <Suspense>
      <VehicleCatalogClient
        initialProducts={products}
        categories={categories}
        initialCategory={slug}
        eyebrow="Tunwal E-Motors range"
        heading={current.name}
        subtitle={current.description}
      />
    </Suspense>
  );
}
