import { publicApi } from '@/services/publicApi';
import { pageMeta } from '@/lib/seo';
import TestRideForm from '@/components/TestRideForm';
import Picture from '@/components/Picture';

export const metadata = {
  ...pageMeta({
    title: "Book a Test Ride",
    description: "Book a free test ride of any Tunwal electric scooter or three-wheeler at Balaji EV Motors. Pick a model and a time — an advisor confirms by phone.",
    path: '/book-test-ride'
  })
};

export default async function BookTestRidePage({ searchParams }) {
  const sp = await searchParams;
  let products = [];
  try {
    const res = await publicApi.getProducts({ productType: 'vehicle', limit: 30 });
    products = res.data || [];
  } catch (_) {}

  return (
    <div className="min-h-screen bg-[#101719] text-white pt-[calc(8rem+var(--bev-bar))] pb-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <p className="eyebrow text-[#F5A900]">SHOWROOM EXPERIENCE</p>
          <h1 className="display-x text-[clamp(1.88rem,3.6vw,3.06rem)] leading-[0.98]">
            Book Your Electric Test Ride.
          </h1>
          <p className="text-white/75 text-base leading-relaxed">
            Feel the silent torque, evaluate seating comfort, inspect colour finishes in daylight, and get honest charging guidance from our showroom specialists.
          </p>
          <div className="rounded-[26px] overflow-hidden border border-white/10 aspect-[4/3]">
            <Picture src="/assets/lifestyle/tunwal-rider-highway.webp" alt="Rider on a Tunwal electric scooter" className="w-full h-full object-cover" />
          </div>
        </div>
        <div className="lg:col-span-7">
          <TestRideForm products={products} initialProductSlug={sp?.vehicle || ''} dark />
        </div>
      </div>
    </div>
  );
}
