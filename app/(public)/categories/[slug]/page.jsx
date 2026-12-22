import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { publicApi } from '@/services/publicApi';
import VehicleCatalogClient from '@/components/VehicleCatalogClient';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, itemListJsonLd, pageMeta } from '@/lib/seo';
import { priceFrom } from '@/utils/product';

const inCategory = (products, cat) => products.filter((p) => (p.category?._id || p.category) === cat._id || p.category?.slug === cat.slug);


async function load(slug) {
  try {
    const [pRes, cRes] = await Promise.all([publicApi.getProducts({ productType: 'vehicle', limit: 60 }), publicApi.getCategories()]);
    const categories = cRes.data || [];
    return { products: pRes.data || [], categories, current: categories.find((c) => c.slug === slug) };
  } catch (_) {
    return { products: [], categories: [], current: null };
  }
}

export async function generateStaticParams() {
  try {
    return ((await publicApi.getCategories()).data || []).map((c) => ({ slug: c.slug }));
  } catch (_) {
    return [];
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { products, current } = await load(slug);
  if (!current) return { title: 'Category not found', robots: { index: false } };
  const list = inCategory(products, current);
  const prices = list.map(priceFrom).filter(Boolean);
  const names = list.map((p) => p.name).join(', ');
  return pageMeta({
    title: `Tunwal ${current.name} — Prices & Specs`,
    description: `${list.length} Tunwal ${current.name.toLowerCase()} at Balaji EV Motors${prices.length ? ` from ₹${Math.min(...prices).toLocaleString('en-IN')} ex-showroom` : ''}: ${names}. Compare range, battery and price, and book a test ride.`.slice(0, 300),
    path: `/categories/${current.slug}`,
    image: current.image?.url
  });
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const { products, categories, current } = await load(slug);
  if (!current) notFound();

  const structured = [
    itemListJsonLd(inCategory(products, current), `Tunwal ${current.name}`),
    breadcrumbJsonLd([{ name: 'Electric vehicles', path: '/electric-vehicles' }, { name: current.name, path: `/categories/${current.slug}` }])
  ];

  return (
    <>
    <JsonLd data={structured} />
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
    </>
  );
}
