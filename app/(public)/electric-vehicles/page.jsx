import { Suspense } from 'react';
import { breadcrumbJsonLd, itemListJsonLd, pageMeta } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import { publicApi } from '@/services/publicApi';
import VehicleCatalogClient from '@/components/VehicleCatalogClient';

export const metadata = {
  ...pageMeta({
    title: "Tunwal Electric Scooters, Three-Wheelers & Utility EVs",
    description: "The full Tunwal E-Motors range at Balaji EV Motors, official distributor of Tunwal E-Motors Limited for South Gujarat: range, battery, specifications, comparison and test rides.",
    path: '/electric-vehicles'
  })
};

export default async function ElectricVehiclesPage() {
  let products = [];
  let categories = [];
  try {
    const [pRes, cRes] = await Promise.all([publicApi.getProducts({ productType: 'vehicle', limit: 60 }), publicApi.getCategories()]);
    products = pRes.data || [];
    categories = cRes.data || [];
  } catch (_) {}

  return (
    <>
      <JsonLd data={[itemListJsonLd(products, 'Tunwal E-Motors range'), breadcrumbJsonLd([{ name: 'Electric vehicles', path: '/electric-vehicles' }])]} />
      <Suspense>
        <VehicleCatalogClient initialProducts={products} categories={categories} />
      </Suspense>
    </>
  );
}
