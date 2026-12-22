import { publicApi } from '@/services/publicApi';
import DynamicCmsPage from '@/components/DynamicCmsPage';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Warranty Policy' };
export default async function WarrantyPage() {
  const res = await publicApi.getPageBySlug('warranty-policy').catch(() => null);
  return <DynamicCmsPage page={res?.data} fallbackTitle="Warranty Policy" />;
}
