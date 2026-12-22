import { publicApi } from '@/services/publicApi';
import { pageMeta } from '@/lib/seo';
import DynamicCmsPage from '@/components/DynamicCmsPage';
export const metadata = {
  ...pageMeta({
    title: "Privacy Policy",
    description: "How Balaji EV Motors collects, uses and protects the details you share through enquiries, test-ride bookings and calls.",
    path: '/privacy-policy'
  })
};
export default async function PrivacyPolicyPage() {
  const res = await publicApi.getPageBySlug('privacy-policy').catch(() => null);
  return <DynamicCmsPage page={res?.data} fallbackTitle="Privacy Policy" />;
}
