import { Suspense } from 'react';
import { publicApi } from '@/services/publicApi';
import VehicleCatalogClient from '@/components/VehicleCatalogClient';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Tunwal Electric Scooters, Three-Wheelers & Utility EVs',
  description: 'The full Tunwal E-Motors range at Balaji EV Motors, an authorised Tunwal dealer: ex-showroom prices, range, battery options, comparison and test rides.'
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
    <Suspense>
      <VehicleCatalogClient initialProducts={products} categories={categories} />
    </Suspense>
  );
}
