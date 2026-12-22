import { publicApi } from '@/services/publicApi';
import TestimonialsSection from '@/sections/TestimonialsSection';
import PageHero from '@/components/PageHero';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Customer Testimonials' };

export default async function TestimonialsPage() {
  let items = [];
  try {
    const res = await publicApi.getTestimonials();
    items = res.data || [];
  } catch (_) {}

  return (
    <div className="bg-[#F4F1E9] min-h-screen">
      <PageHero eyebrow="Rider voices" title="Customer stories" subtitle="What riders say after buying, servicing and living with their electric vehicles." crumbs={[{ label: 'Testimonials' }]} />
      <TestimonialsSection
        section={{
          eyebrow: 'Reviews',
          heading: 'From our riders'
        }}
        testimonials={items}
      />
    </div>
  );
}
