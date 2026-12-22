import { publicApi } from '@/services/publicApi';
import DynamicCmsPage from '@/components/DynamicCmsPage';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Delivery Policy' };
export default async function DeliveryPage() {
  const res = await publicApi.getPageBySlug('delivery-policy').catch(() => null);
  return <DynamicCmsPage page={res?.data} fallbackTitle="Delivery Policy" />;
}
