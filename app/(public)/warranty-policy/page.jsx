import { publicApi } from '@/services/publicApi';
import { pageMeta } from '@/lib/seo';
import DynamicCmsPage from '@/components/DynamicCmsPage';
export const metadata = {
  ...pageMeta({
    title: "Warranty Policy",
    description: "Warranty on Tunwal electric vehicles bought at Balaji EV Motors: what is covered, how to claim and how service is handled.",
    path: '/warranty-policy'
  })
};
export default async function WarrantyPage() {
  const res = await publicApi.getPageBySlug('warranty-policy').catch(() => null);
  return <DynamicCmsPage page={res?.data} fallbackTitle="Warranty Policy" />;
}
