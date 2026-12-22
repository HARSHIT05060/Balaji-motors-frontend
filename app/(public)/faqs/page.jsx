import { publicApi } from '@/services/publicApi';
import { faqJsonLd, pageMeta } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import FaqSection from '@/sections/FaqSection';
import PageHero from '@/components/PageHero';

export const metadata = {
  ...pageMeta({
    title: "Frequently Asked Questions",
    description: "Answers on Tunwal electric scooters: driving licence rules for 25 km/h EVs, range, charging time, batteries, warranty, on-road price and test rides.",
    path: '/faqs'
  })
};

export default async function FaqsPage() {
  let faqs = [];
  try {
    const res = await publicApi.getFaqs();
    faqs = res.data || [];
  } catch (_) {}

  return (
    <div className="bg-[#F4F1E9] min-h-screen">
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHero eyebrow="Help centre" title="Frequently asked questions" subtitle="Clear answers on bookings, charging, service, warranty and indicative financing." crumbs={[{ label: 'FAQs' }]} />
      <FaqSection
        section={{
          eyebrow: 'Before you visit',
          heading: 'Answers riders ask us most',
          subtitle: 'Can’t find your question? Call or WhatsApp the showroom and we’ll help.'
        }}
        faqs={faqs}
      />
    </div>
  );
}
