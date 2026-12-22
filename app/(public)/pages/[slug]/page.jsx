import { notFound } from 'next/navigation';
import { publicApi } from '@/services/publicApi';
import DynamicCmsPage from '@/components/DynamicCmsPage';
export const dynamic = 'force-dynamic';
export default async function CustomCmsPage({ params }) {
  const { slug } = await params;
  const res = await publicApi.getPageBySlug(slug).catch(() => null);
  if (!res?.data) notFound();
  return <DynamicCmsPage page={res.data} />;
}
