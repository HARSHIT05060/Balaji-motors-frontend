import { publicApi } from '@/services/publicApi';
import HomepageRenderer from '@/sections/HomepageRenderer';
import IntroLoader from '@/components/intro/IntroLoader';
import JsonLd from '@/components/JsonLd';
import { faqJsonLd, itemListJsonLd, pageMeta } from '@/lib/seo';


export async function generateMetadata() {
  let seo = {};
  try {
    seo = (await publicApi.getSettings())?.data?.settings?.seo || {};
  } catch (_) {}
  return {
    ...pageMeta({
      description: seo.defaultDescription || 'Official distributor of Tunwal E-Motors Limited for South Gujarat: Tunwal electric scooters and three-wheelers in Surat, with spare parts, test rides and after-sales service.',
      path: '/'
    }),
    title: { absolute: seo.siteTitle || 'Balaji EV Motors | Official Tunwal E-Motors Distributor, South Gujarat' }
  };
}

export default async function HomePage() {
  let data = { sections: [], heroBanners: [], promoBanners: [], categories: [], featuredProducts: [], showcaseProducts: [], features: [], testimonials: [], gallery: [], faqs: [], settings: {} };
  try {
    const res = await publicApi.getHome();
    if (res?.data) data = res.data;
  } catch (err) {
    console.warn('Home API fetch fallback:', err.message);
  }

  // the dealer and website entities come from the layout; here: the range and the FAQs
  const vehicles = (data.featuredProducts?.length ? data.featuredProducts : data.showcaseProducts) || [];
  const structured = [vehicles.length && itemListJsonLd(vehicles, 'Featured Tunwal models'), faqJsonLd(data.faqs)];

  return (
    <>
      <JsonLd data={structured} />
      <IntroLoader />
      <HomepageRenderer data={data} />
    </>
  );
}
