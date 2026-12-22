import { publicApi } from '@/services/publicApi';
import { pageMeta } from '@/lib/seo';
import DynamicCmsPage from '@/components/DynamicCmsPage';
export const metadata = {
  ...pageMeta({
    title: "Terms & Conditions",
    description: "Terms for using the Balaji EV Motors website, enquiries, bookings and published prices.",
    path: '/terms-and-conditions'
  })
};
export default async function TermsPage() {
  const res = await publicApi.getPageBySlug('terms-and-conditions').catch(() => null);
  return <DynamicCmsPage page={res?.data} fallbackTitle="Terms & Conditions" />;
}
