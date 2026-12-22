import { publicApi } from '@/services/publicApi';
import { pageMeta } from '@/lib/seo';
import DynamicCmsPage from '@/components/DynamicCmsPage';
export const metadata = {
  ...pageMeta({
    title: "Delivery Policy",
    description: "How delivery of your Tunwal electric vehicle from Balaji EV Motors works: timelines, documents, registration help and handover.",
    path: '/delivery-policy'
  })
};
export default async function DeliveryPage() {
  const res = await publicApi.getPageBySlug('delivery-policy').catch(() => null);
  return <DynamicCmsPage page={res?.data} fallbackTitle="Delivery Policy" />;
}
