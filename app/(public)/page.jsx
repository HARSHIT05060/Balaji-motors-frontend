import { publicApi } from '@/services/publicApi';
import HomepageRenderer from '@/sections/HomepageRenderer';
import IntroLoader from '@/components/intro/IntroLoader';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  try {
    const res = await publicApi.getSettings();
    const seo = res?.data?.settings?.seo || {};
    return {
      title: seo.siteTitle || 'Balaji EV Motors | Electric Mobility Dealership',
      description: seo.defaultDescription || 'Explore electric scooters, bikes, three-wheelers, batteries, accessories, and EV servicing.'
    };
  } catch (_) {
    return { title: 'Balaji EV Motors | Electric Mobility Dealership' };
  }
}

export default async function HomePage() {
  let data = { sections: [], heroBanners: [], promoBanners: [], categories: [], featuredProducts: [], showcaseProducts: [], features: [], testimonials: [], gallery: [], faqs: [], settings: {} };
  try {
    const res = await publicApi.getHome();
    if (res?.data) data = res.data;
  } catch (err) {
    console.warn('Home API fetch fallback:', err.message);
  }

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    name: data.settings?.businessName || 'Balaji EV Motors',
    description: data.settings?.seo?.defaultDescription,
    telephone: data.settings?.contactPhone,
    email: data.settings?.contactEmail,
    address: data.settings?.address
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <IntroLoader />
      <HomepageRenderer data={data} />
    </>
  );
}
