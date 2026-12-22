import { publicApi } from '@/services/publicApi';
import DynamicCmsPage from '@/components/DynamicCmsPage';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Terms & Conditions' };
export default async function TermsPage() {
  const res = await publicApi.getPageBySlug('terms-and-conditions').catch(() => null);
  return <DynamicCmsPage page={res?.data} fallbackTitle="Terms & Conditions" />;
}
