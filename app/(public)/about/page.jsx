import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { ArrowUpRight, BatteryCharging, Bike, Clock, MapPin, Phone, Wrench, Zap } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import PageHero from '@/components/PageHero';
import { CmsSection, RichText } from '@/components/DynamicCmsPage';
import Picture from '@/components/Picture';
import { showroomPhones } from '@/lib/brand';

export const metadata = {
  ...pageMeta({
    title: "About Balaji EV Motors",
    description: "Balaji EV Motors is the official distributor of Tunwal E-Motors Limited for South Gujarat, in Surat: the full Tunwal range, honest test-ride-first advice, registration help and after-sales service.",
    path: '/about'
  })
};

const LINES = [
  { icon: Bike, title: 'Electric Vehicles', text: 'The Tunwal E-Motors range — electric scooters and three-wheelers — as the official Tunwal distributor for South Gujarat.', href: '/electric-vehicles', img: '/assets/lifestyle/tunwal-riders-country-road.webp' },
  { icon: BatteryCharging, title: 'Batteries', text: 'Battery packs and chargers, with guidance on chemistry, care and charging habits.', href: '/batteries-accessories', img: '/assets/lifestyle/tunwal-rider-home.webp' },
  { icon: Wrench, title: 'Service', text: 'Inspections, brake and tyre checks, diagnostics and accessory fitting at our service desk.', href: '/service-support', img: '/assets/lifestyle/tunwal-rider-forest-road.webp' },
  { icon: Zap, title: 'Auto Solutions', text: 'Charging setups, accessories and after-sales help that keep you riding.', href: '/contact', img: '/assets/lifestyle/tunwal-riders-monsoon.webp' }
];

const APPROACH = [
  { n: '01', title: 'We listen first', text: 'Your daily distance, load, budget and charging access decide what we recommend, not what we need to move.' },
  { n: '02', title: 'You ride before you buy', text: 'Test ride the shortlisted models and compare them side by side with an advisor.' },
  { n: '03', title: 'We stay after delivery', text: 'Servicing, battery health checks and genuine accessories from the same team that sold you the vehicle.' }
];

export default async function AboutPage() {
  const [pRes, fRes, sRes] = await Promise.all([
    publicApi.getPageBySlug('about').catch(() => null),
    publicApi.getFeatures('why_choose_us').catch(() => null),
    publicApi.getSettings().catch(() => null)
  ]);
  const page = pRes?.data;
  const features = (fRes?.data || []).filter((f) => f.isActive !== false);
  const s = sRes?.data?.settings || {};

  return (
    <div className="bg-[#F4F1E9] text-[#101719]">
      <PageHero
        eyebrow={page?.eyebrow || 'Our story'}
        title={page?.title || 'About Balaji EV Motors'}
        subtitle={page?.subtitle || 'Helping our community move toward cleaner, smarter and more dependable everyday mobility.'}
        image={page?.heroImage?.url || '/assets/lifestyle/tunwal-riders-country-road.webp'}
        crumbs={[{ label: 'About Us' }]}
      />

      {/* Story */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-10 pb-20 sm:pb-24 grid lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-[#087B45] mb-4">Who we are</p>
          <h2 className="font-serif-display text-[clamp(1.8rem,3.2vw,2.75rem)] leading-[1.05]">Electric mobility, explained honestly.</h2>
        </div>
        <div className="lg:col-span-7 text-base sm:text-[1.05rem]">
          <RichText text={page?.content || 'Balaji EV Motors is dedicated to making electric mobility approachable, transparent and well supported.'} />
        </div>
      </section>

      {/* What we do */}
      <section className="bg-[#0A0F10] text-white rounded-[32px] sm:rounded-[48px] py-20 sm:py-24">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div>
              <p className="eyebrow text-[#F5A900] mb-4">What we do</p>
              <h2 className="font-serif-display text-[clamp(1.8rem,3.2vw,2.75rem)] leading-[1.05] max-w-xl">One showroom for the whole electric journey.</h2>
            </div>
            <Link href="/electric-vehicles" className="btn-outline-light">Explore vehicles <ArrowUpRight className="w-4 h-4" /></Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LINES.map(({ icon: Icon, title, text, href, img }) => (
              <Link key={title} href={href} className="group relative overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.03] min-h-[340px] flex flex-col justify-end p-6">
                <Picture sizes="(min-width: 1024px) 33vw, 100vw" src={img} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-45 transition duration-700 group-hover:scale-105 group-hover:opacity-60" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10] via-[#0A0F10]/70 to-transparent" />
                <div className="relative">
                  <span className="mb-4 inline-flex w-11 h-11 rounded-2xl bg-[#F5A900] text-[#101719] items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-semibold mb-2 flex items-center gap-2">
                    {title} <ArrowUpRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition" />
                  </h3>
                  <p className="text-sm text-white/65 leading-relaxed">{text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Approach */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <p className="eyebrow text-[#087B45] mb-4">How we work</p>
        <h2 className="font-serif-display text-[clamp(1.8rem,3.2vw,2.75rem)] leading-[1.05] max-w-2xl mb-12">Advice over hype, at every step.</h2>
        <ol className="grid md:grid-cols-3 gap-4 sm:gap-5">
          {APPROACH.map((a) => (
            <li key={a.n} className="rounded-[24px] bg-white border border-[#101719]/10 p-7">
              <span className="display-x text-[2.4rem] text-[#F5A900] leading-none">{a.n}</span>
              <h3 className="mt-5 mb-2 text-lg font-semibold">{a.title}</h3>
              <p className="text-sm text-[#5C6661] leading-relaxed">{a.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {features.length > 0 && (
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pb-20 sm:pb-24">
          <CmsSection
            sec={{
              type: 'feature_grid',
              heading: 'Why riders trust us',
              items: features.map((f) => ({ title: f.heading, description: f.description, icon: f.icon }))
            }}
          />
        </div>
      )}

      {page?.sections?.length > 0 && (
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pb-20 space-y-12">
          {page.sections.map((sec, i) => <CmsSection key={i} sec={sec} />)}
        </div>
      )}

      {/* Visit */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 pb-24">
        <div className="relative overflow-hidden rounded-[32px] bg-[#087B45] text-white grid lg:grid-cols-2">
          <div className="p-8 sm:p-12">
            <p className="eyebrow text-white/70 mb-4">Visit the showroom</p>
            <h2 className="font-serif-display text-[clamp(1.8rem,3vw,2.6rem)] leading-[1.05] mb-7">Come see, sit on and ride them.</h2>
            <ul className="space-y-3 text-sm text-white/85 mb-8">
              {s.address && <li className="flex gap-3"><MapPin className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />{s.address}</li>}
              {s.workingHours && <li className="flex gap-3"><Clock className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />{s.workingHours}</li>}
              {showroomPhones(s).length > 0 && (
                <li className="flex gap-3"><Phone className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /><span>{showroomPhones(s).map((p, i) => <span key={p.tel}>{i > 0 && ' / '}<a href={p.tel} className="hover:underline whitespace-nowrap">{p.display}</a></span>)}</span></li>
              )}
            </ul>
            <div className="flex flex-wrap gap-3">
              <Link href="/book-test-ride" className="btn-lime">Book a test ride <ArrowUpRight className="w-4 h-4" /></Link>
              <Link href="/contact" className="btn-outline-light">Get directions</Link>
            </div>
          </div>
          <div className="relative min-h-[280px]">
            <Picture sizes="(min-width: 1024px) 50vw, 100vw" src="/assets/lifestyle/tunwal-rider-highway.webp" alt="Rider on a Tunwal electric scooter" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
          </div>
        </div>
      </section>
    </div>
  );
}
