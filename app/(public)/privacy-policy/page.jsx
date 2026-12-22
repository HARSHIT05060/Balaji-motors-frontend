import { publicApi } from '@/services/publicApi';
import DynamicCmsPage from '@/components/DynamicCmsPage';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Privacy Policy' };
export default async function PrivacyPolicyPage() {
  const res = await publicApi.getPageBySlug('privacy-policy').catch(() => null);
  return <DynamicCmsPage page={res?.data} fallbackTitle="Privacy Policy" />;
}
