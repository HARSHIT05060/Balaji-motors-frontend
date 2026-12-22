import { publicApi } from '@/services/publicApi';
import { pageMeta } from '@/lib/seo';
import TechnologyFeaturesSection from '@/sections/TechnologyFeaturesSection';
import CurvedDivider from '@/components/CurvedDivider';
import PageHero from '@/components/PageHero';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export const metadata = {
  ...pageMeta({
    title: "EV Technology",
    description: "How Tunwal electric scooters work: BLDC hub motors, lead-acid and lithium-ion battery options, charging from a home socket and low-speed licence-free riding.",
    path: '/technology'
  })
};

export default async function TechnologyPage() {
  let features = [];
  try {
    const res = await publicApi.getFeatures();
    features = res.data || [];
  } catch (_) {}

  return (
    <div className="bg-[#101719] text-white min-h-screen">
      <PageHero eyebrow="EV engineering" title="Connected. Efficient. Built for everyday roads." subtitle="The battery guidance, smart charging routines and motor efficiency behind modern electric mobility at Balaji EV Motors." crumbs={[{ label: 'Technology' }]} lip={null} />
      <TechnologyFeaturesSection section={{ eyebrow: 'CORE CAPABILITIES', heading: 'Technology Overview' }} features={features} />
      <CurvedDivider from="#101719" to="#F4F1E9" />
      <section className="bg-[#F4F1E9] text-[#101719] py-20 text-center px-5">
        <h2 className="font-serif-display text-[clamp(1.6rem,2.8vw,2.4rem)] text-[#101719] mb-4">See it in action at our showroom.</h2>
        <p className="text-sm text-[#5C6661] max-w-xl mx-auto mb-7">Our advisors will walk you through charging setups, battery maintenance, and test rides.</p>
        <Link href="/book-test-ride" className="btn-forest">Book a Test Ride <ArrowUpRight className="w-4 h-4" /></Link>
      </section>
    </div>
  );
}
