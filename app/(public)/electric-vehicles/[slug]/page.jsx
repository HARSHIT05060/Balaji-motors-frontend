import { notFound } from 'next/navigation';
import { publicApi } from '@/services/publicApi';
import ProductDetailClient from '@/components/ProductDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const res = await publicApi.getProductBySlug(slug);
    const p = res.data?.product;
    if (!p) return { title: 'Vehicle Not Found' };
    return {
      title: p.seo?.title || p.name,
      description: p.seo?.description || p.shortDescription,
      openGraph: {
        title: p.seo?.title || p.name,
        description: p.seo?.description || p.shortDescription,
        images: p.seo?.ogImage || p.images?.[0]?.url ? [p.seo?.ogImage || p.images[0].url] : []
      }
    };
  } catch (_) {
    return { title: 'Vehicle Details' };
  }
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  let data = null;
  try {
    const res = await publicApi.getProductBySlug(slug);
    data = res.data;
  } catch (_) {
    notFound();
  }
  if (!data?.product) notFound();

  const p = data.product;
  const prices = (p.configurations || []).map((c) => c.exShowroomPrice).filter(Boolean);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `Tunwal ${p.name}`,
    sku: p.sku,
    description: p.description || p.shortDescription,
    brand: { '@type': 'Brand', name: p.brand?.name || 'Tunwal E-Motors' },
    image: (p.images || []).map((i) => i.url),
    ...(prices.length && {
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'INR',
        lowPrice: Math.min(...prices),
        highPrice: Math.max(...prices),
        offerCount: prices.length,
        seller: { '@type': 'AutoDealer', name: 'Balaji EV Motors' }
      }
    })
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetailClient product={data.product} related={data.related || []} />
    </>
  );
}
