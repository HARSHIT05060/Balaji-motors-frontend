import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { ArrowUpRight, BatteryCharging, CalendarCheck, CircleGauge, Clock, Cpu, Disc3, MessageCircle, Phone, PlugZap, Puzzle, ScanSearch, Wrench } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import { CmsSection, RichText } from '@/components/DynamicCmsPage';
import { getWhatsAppUrl } from '@/utils/format';
import { showroomPhones } from '@/lib/brand';

export const metadata = {
  ...pageMeta({
    title: "Service & Support",
    description: "EV servicing, battery health checks, brake and tyre care, diagnostics and accessory fitting for Tunwal electric vehicles at Balaji EV Motors.",
    path: '/service-support'
  })
};

const SERVICES = [
  { icon: ScanSearch, title: 'Periodic EV inspection', text: 'A full walk-round of electricals, body, lights, suspension and controls at regular intervals.' },
  { icon: BatteryCharging, title: 'Battery health & care', text: 'Health check of your pack and charger, with advice on charging habits that protect it.' },
  { icon: Disc3, title: 'Brakes & tyres', text: 'Pad and shoe wear, disc condition, tyre pressure, tread and puncture repair.' },
  { icon: Cpu, title: 'Electrical & software diagnostics', text: 'Fault codes, controller and wiring checks, and software updates where the maker supports them.' },
  { icon: Puzzle, title: 'Accessory installation', text: 'Genuine accessories fitted and checked so they don’t affect warranty or safety.' },
  { icon: PlugZap, title: 'Charging setup guidance', text: 'Help choosing the right socket, charger and routine for your home or workplace.' }
];

const STEPS = [
  { icon: CalendarCheck, title: 'Request a slot', text: 'Send the form, call or WhatsApp us with your vehicle and the issue.' },
  { icon: Phone, title: 'We confirm', text: 'Our service desk calls back to confirm a time that suits you.' },
  { icon: Wrench, title: 'Inspect & estimate', text: 'We check the vehicle and explain any work and cost before starting.' },
  { icon: CircleGauge, title: 'Ride out', text: 'Pick up your vehicle with a summary of what was done.' }
];

export default async function ServiceSupportPage() {
  const [pRes, sRes] = await Promise.all([
    publicApi.getPageBySlug('service-support').catch(() => null),
    publicApi.getSettings().catch(() => null)
  ]);
  const page = pRes?.data;
  const s = sRes?.data?.settings || {};

  return (
    <div className="bg-[#F4F1E9] text-[#101719]">
      <PageHero
        eyebrow={page?.eyebrow || 'After-sales care'}
        title={page?.title || 'Service & Support'}
        subtitle={page?.subtitle || 'Dependable servicing, genuine accessories and battery health support from our EV specialists.'}
        image={page?.heroImage?.url || '/assets/lifestyle/tunwal-rider-forest-road.webp'}
        crumbs={[{ label: 'Service & Support' }]}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#book-service" className="btn-lime">Book a service <ArrowUpRight className="w-4 h-4" /></a>
          {showroomPhones(s)[0] && (
            <a href={showroomPhones(s)[0].tel} className="btn-outline-light"><Phone className="w-4 h-4" /> {showroomPhones(s)[0].display}</a>
          )}
        </div>
      </PageHero>

      {/* What we service */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-10 pb-20 sm:pb-24">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 mb-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-[#087B45] mb-4">What we look after</p>
            <h2 className="font-serif-display text-[clamp(1.8rem,3.2vw,2.75rem)] leading-[1.05]">Service built around electric drivetrains.</h2>
          </div>
          {page?.content && (
            <div className="lg:col-span-7 lg:pt-8">
              <RichText text={page.content} />
            </div>
          )}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {SERVICES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="spotlight-border rounded-[24px] bg-white border border-[#101719]/10 p-6 sm:p-7">
              <span className="mb-5 inline-flex w-11 h-11 rounded-2xl bg-[#101719] text-[#F5A900] items-center justify-center">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-semibold text-[1.05rem] mb-1.5">{title}</h3>
              <p className="text-sm text-[#5C6661] leading-relaxed">{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Process */}
      <section className="bg-[#0A0F10] text-white rounded-[32px] sm:rounded-[48px] py-20 sm:py-24">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
          <p className="eyebrow text-[#F5A900] mb-4">How it works</p>
          <h2 className="font-serif-display text-[clamp(1.8rem,3.2vw,2.75rem)] leading-[1.05] max-w-xl mb-12">Four steps, no surprises.</h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative rounded-[24px] border border-white/10 bg-white/[0.03] p-6">
                <div className="flex items-center justify-between mb-8">
                  <Icon className="w-6 h-6 text-[#F5A900]" aria-hidden="true" />
                  <span className="font-label text-xs tracking-[0.2em] text-white/40">STEP {String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="text-lg font-semibold mb-2">{title}</h3>
                <p className="text-sm text-white/60 leading-relaxed">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {page?.sections?.length > 0 && (
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-20 space-y-12">
          {page.sections.map((sec, i) => <CmsSection key={i} sec={sec} />)}
        </div>
      )}

      {/* Booking */}
      <section id="book-service" className="scroll-mt-24 max-w-[1400px] mx-auto px-5 sm:px-8 py-20 sm:py-24 grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
          <p className="eyebrow text-[#087B45]">Book a service</p>
          <h2 className="font-serif-display text-[clamp(1.8rem,3vw,2.5rem)] leading-[1.05]">Tell us what your EV needs.</h2>
          <p className="text-[#5C6661]">Mention your vehicle model and the issue. Our service desk will confirm a slot.</p>
          <div className="rounded-[24px] bg-white border border-[#101719]/10 p-6 space-y-4 text-sm">
            {showroomPhones(s).map((p) => (
              <a key={p.tel} href={p.tel} className="flex items-center gap-3 hover:text-[#087B45]">
                <Phone className="w-4 h-4 text-[#087B45]" aria-hidden="true" /> {p.display}
              </a>
            ))}
            {s.whatsappNumber && (
              <a href={getWhatsAppUrl(s.whatsappNumber, 'Hi, I would like to book a service for my EV.')} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-[#087B45]">
                <MessageCircle className="w-4 h-4 text-[#087B45]" aria-hidden="true" /> WhatsApp the service desk
              </a>
            )}
            {s.workingHours && (
              <p className="flex items-center gap-3 text-[#5C6661]"><Clock className="w-4 h-4 text-[#087B45]" aria-hidden="true" /> {s.workingHours}</p>
            )}
          </div>
          <Link href="/faqs" className="inline-flex items-center gap-2 text-sm font-semibold text-[#101719] hover:text-[#087B45]">
            Read service FAQs <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="lg:col-span-8">
          <ContactForm source="service" />
        </div>
      </section>
    </div>
  );
}
