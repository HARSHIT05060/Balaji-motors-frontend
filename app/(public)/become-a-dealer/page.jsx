import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  ClipboardCheck,
  Handshake,
  Layers,
  LineChart,
  MapPin,
  MessagesSquare,
  Phone,
  Plus,
  Rocket,
  Store,
  UserRound,
  Users,
  Wrench
} from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import { pageMeta, businessFacts, breadcrumbJsonLd, faqJsonLd } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import DealerForm from '@/components/dealer/DealerForm';
import Picture from '@/components/Picture';

const PATH = '/become-a-dealer';

export const metadata = pageMeta({
  title: 'Become a Dealer — EV Dealership Enquiry',
  description:
    'Apply to become an electric vehicle dealer with Balaji EV Motors, official distributor of Tunwal E-Motors Limited for South Gujarat. Electric scooters and three-wheelers — submit your dealership enquiry online.',
  path: PATH,
  image: '/assets/banners/tunwal-range-desktop.webp',
  keywords: ['EV dealership', 'electric scooter dealership', 'Tunwal dealership', 'become an EV dealer', 'electric vehicle dealer enquiry', 'Balaji EV Motors dealer']
});

// Benefits Balaji EV Motors can actually offer — no promises of profit, sales or territory.
const BENEFITS = [
  { icon: LineChart, title: 'A growing category', body: 'Electric two- and three-wheelers are a fast-growing part of Indian mobility, and more customers are asking for them every year.' },
  { icon: Layers, title: 'Two product categories', body: 'Electric scooters and three-wheelers from one partner, so you can serve daily commuters, families and senior riders.' },
  { icon: BadgeCheck, title: 'The Tunwal range', body: 'Work with the Tunwal E-Motors range that Balaji EV Motors distributes, with published specifications and manufacturer support.' },
  { icon: Users, title: 'Build a local customer base', body: 'Bring test rides, sales and after-sales advice to customers in your own town or neighbourhood.' },
  { icon: MessagesSquare, title: 'Sales & product support', body: 'Product information, specifications and guidance from our team so you can answer customer questions with confidence.' },
  { icon: Handshake, title: 'A partnership, not a transaction', body: 'We discuss your plans, location and requirements with you directly before anything is agreed.' }
];

const APPLICANTS = [
  { icon: Store, title: 'Existing automobile dealers', body: 'Add electric models alongside your current range.' },
  { icon: Rocket, title: 'EV entrepreneurs', body: 'Start a business focused on electric mobility.' },
  { icon: Building2, title: 'Business owners', body: 'Diversify an existing business with EV sales.' },
  { icon: Wrench, title: 'Showroom owners', body: 'Put showroom or commercial space to work.' },
  { icon: UserRound, title: 'First-time investors', body: 'Explore a first business in a growing segment.' }
];

const STEPS = [
  { title: 'Submit your enquiry', body: 'Fill in the dealership form below — it takes about three minutes.' },
  { title: 'We review your application', body: 'Our team looks at your location, experience and requirements.' },
  { title: 'Discuss the opportunity', body: 'We talk through business requirements and how a partnership could work.' },
  { title: 'Complete the partnership', body: 'If both sides agree and the application is approved, we complete the formalities together.' }
];

const FAQS = [
  {
    question: 'How can I become a Balaji EV Motors dealer?',
    answer: 'Submit the dealership enquiry form on this page. Our team reviews every application and contacts you to discuss your plans. A dealership is only confirmed after those discussions and approval.'
  },
  {
    question: 'Who can apply?',
    answer: 'Existing automobile dealers, EV entrepreneurs, business owners, showroom owners and first-time business investors are all welcome to apply. Every application is reviewed individually.'
  },
  {
    question: 'What documents are required?',
    answer: 'You do not need to upload anything with this form. The documents needed depend on your business type and location, and our team will share the exact list when we discuss your application.'
  },
  {
    question: 'Is an existing showroom necessary?',
    answer: 'You can apply without one — choose "No" or "Planning to open one" in the form. Premises are part of the discussion with our team.'
  },
  {
    question: 'What investment is required?',
    answer: 'It depends on the location, the scale of the business and the product mix, so we do not publish a fixed figure. Share your approximate capacity in the form and our team will discuss the details with you.'
  },
  {
    question: 'Which vehicle categories are available?',
    answer: 'Electric scooters and electric three-wheelers from the Tunwal E-Motors range. You can choose one or both in the form.'
  },
  {
    question: 'How long does the application process take?',
    answer: 'It varies with each application and the discussions involved. Our team contacts you after reviewing your enquiry and will explain the next steps and the likely timeline.'
  },
  {
    question: 'How can I contact the dealership team?',
    answer: 'Submit the form on this page and our team will get in touch, or reach us through the contact page.'
  }
];

// Real Tunwal studio photographs per category.
const CATEGORY_CARDS = [
  { slug: 'electric-scooters', title: 'Electric Scooters', image: '/assets/products/lithino-pro/lithino-pro-studio.webp', alt: 'Tunwal Lithino Pro electric scooter' },
  { slug: 'electric-three-wheelers', title: 'Three-Wheelers', image: '/assets/products/storm-advance-1/storm-advance-1-studio.webp', alt: 'Tunwal Storm Advance 1 electric three-wheeler' }
];

const catSlug = (p) => p?.category?.slug || p?.categorySlug || '';

export default async function BecomeADealerPage() {
  let products = [];
  let settings = {};
  try {
    const [p, s] = await Promise.all([publicApi.getProducts({ productType: 'vehicle', limit: 60 }), publicApi.getSettings()]);
    products = p.data || [];
    settings = s.data?.settings || {};
  } catch (_) {
    // the page still works without live counts
  }
  const { phone } = businessFacts(settings);
  const talkHref = phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : '/contact';
  const cards = CATEGORY_CARDS.map((c) => {
    const models = products.filter((p) => catSlug(p) === c.slug);
    return { ...c, count: models.length, names: models.slice(0, 3).map((m) => m.name) };
  });

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: 'Home', url: '/' }, { name: 'Become a Dealer', url: PATH }]),
          faqJsonLd(FAQS)
        ]}
      />

      {/* 1 — Hero */}
      <section className="relative overflow-hidden bg-[#0A0F10] text-white pt-[calc(7rem+var(--bev-bar))] sm:pt-[calc(8rem+var(--bev-bar))] pb-20 sm:pb-24">
        <div aria-hidden="true" className="absolute -top-40 right-[-10%] w-[620px] h-[620px] rounded-full bg-[#F5A900]/10 blur-[120px]" />
        <div aria-hidden="true" className="absolute -bottom-52 left-[-10%] w-[520px] h-[520px] rounded-full bg-[#087B45]/15 blur-[120px]" />
        <div className="relative max-w-[1400px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          <div className="lg:col-span-6 xl:col-span-5">
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-1.5 text-[11px] font-label uppercase tracking-[0.2em] text-white/45">
                <li><Link href="/" className="hover:text-white transition">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-white/75">Become a Dealer</li>
              </ol>
            </nav>
            <p className="flex items-center gap-3 eyebrow text-[#F5A900] mb-4">
              <span className="tri-stripe" aria-hidden="true"><i /><i /><i /></span>
              Dealership partnership
            </p>
            <h1 className="display-x text-[clamp(2rem,4vw,3.4rem)] leading-[0.98]">
              Partner With Balaji EV Motors. <span className="text-[#F5A900]">Drive the Future of Electric Mobility.</span>
            </h1>
            <p className="mt-5 text-white/70 text-base sm:text-lg max-w-xl leading-relaxed">
              Join our growing electric mobility business and explore dealership opportunities with Balaji EV Motors, official distributor of Tunwal E-Motors Limited for South Gujarat.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#apply" className="btn-lime">Apply for Dealership <ArrowRight className="w-4 h-4" /></a>
              <a href={talkHref} className="btn-outline-light">
                {phone ? <Phone className="w-4 h-4" /> : <MessagesSquare className="w-4 h-4" />} Talk to Our Team
              </a>
            </div>
          </div>
          <div className="lg:col-span-6 xl:col-span-7">
            <div className="relative rounded-[28px] overflow-hidden border border-white/10 aspect-[2/1] shadow-2xl">
              <Picture
                src="/assets/banners/tunwal-range-desktop.webp"
                alt="Tunwal Lithino Pro, Storm XL and Roma N electric scooters"
                width="2400"
                height="1200"
                sizes="(min-width: 1280px) 56vw, (min-width: 1024px) 50vw, 100vw"
                fetchPriority="high"
                className="w-full h-full object-cover object-[70%_center]"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/55 via-transparent to-transparent" />
              <p className="absolute left-5 bottom-4 font-label text-[11px] uppercase tracking-[0.2em] text-white/70">Tunwal E-Motors range · official distributor</p>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-8 rounded-t-[32px] sm:rounded-t-[48px] bg-[#F4F1E9]" />
      </section>

      <div className="bg-[#F4F1E9] text-[#101719]">
        {/* 2 — Why */}
        <section className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="max-w-2xl">
            <p className="eyebrow text-[#087B45]">Why become our dealer?</p>
            <h2 className="display-wide text-[clamp(1.6rem,3vw,2.5rem)] leading-tight mt-3">What a partnership with Balaji EV Motors offers</h2>
          </div>
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BENEFITS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="group rounded-[24px] bg-white border border-[#101719]/10 p-6 transition hover:-translate-y-1 hover:shadow-lg">
                <span className="w-11 h-11 rounded-2xl bg-[#101719] text-[#F5A900] flex items-center justify-center"><Icon className="w-5 h-5" aria-hidden="true" /></span>
                <h3 className="mt-5 font-label font-bold text-lg">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C6661]">{body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-[#5C6661] max-w-3xl">
            Business results depend on many factors, including location and local demand. We do not promise sales, profits, returns or exclusive territories.
          </p>
        </section>

        {/* 3 — Categories */}
        <section className="bg-[#0A0F10] text-white">
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="eyebrow text-[#F5A900]">Available product categories</p>
                <h2 className="display-wide text-[clamp(1.6rem,3vw,2.5rem)] leading-tight mt-3">Two ways to serve your market</h2>
              </div>
              <Link href="/electric-vehicles" className="btn-outline-light !py-2.5">See every model <ArrowUpRight className="w-4 h-4" /></Link>
            </div>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
              {cards.map((c) => (
                <Link key={c.slug} href={`/categories/${c.slug}`} className="group relative rounded-[24px] overflow-hidden border border-white/10 bg-gradient-to-b from-[#16201F] to-[#0D1314] p-6 flex flex-col">
                  <div className="aspect-[4/3] flex items-end justify-center">
                    <Picture sizes="(min-width: 768px) 40vw, 80vw" src={c.image} alt={c.alt} loading="lazy" className="max-h-full w-auto object-contain transition duration-500 group-hover:scale-[1.04]" />
                  </div>
                  <div className="mt-5 flex items-end justify-between gap-3">
                    <div>
                      <h3 className="font-label font-bold text-xl">{c.title}</h3>
                      {c.count > 0 && <p className="mt-1 text-sm text-white/55">{c.count} model{c.count > 1 ? 's' : ''}{c.names.length ? ` · ${c.names.join(', ')}` : ''}</p>}
                    </div>
                    <span className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center shrink-0 transition group-hover:bg-[#F5A900] group-hover:text-[#101719] group-hover:border-[#F5A900]">
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 4 — Who can apply + 5 — Process */}
        <section className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16">
          <div>
            <p className="eyebrow text-[#087B45]">Who can apply?</p>
            <h2 className="display-wide text-[clamp(1.5rem,2.6vw,2.2rem)] leading-tight mt-3">Open to new and established businesses</h2>
            <ul className="mt-8 space-y-3">
              {APPLICANTS.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex items-start gap-4 rounded-2xl bg-white border border-[#101719]/10 p-4">
                  <span className="w-10 h-10 rounded-xl bg-[#087B45]/10 text-[#087B45] flex items-center justify-center shrink-0"><Icon className="w-5 h-5" aria-hidden="true" /></span>
                  <span>
                    <span className="block font-label font-bold">{title}</span>
                    <span className="block text-sm text-[#5C6661]">{body}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-[#5C6661]">All applications are subject to discussion and approval by Balaji EV Motors.</p>
          </div>

          <div>
            <p className="eyebrow text-[#087B45]">Dealership process</p>
            <h2 className="display-wide text-[clamp(1.5rem,2.6vw,2.2rem)] leading-tight mt-3">Four simple steps</h2>
            <ol className="mt-8 relative">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative flex gap-5 pb-8 last:pb-0">
                  {i < STEPS.length - 1 && <span aria-hidden="true" className="absolute left-[21px] top-12 bottom-1 w-px bg-[#101719]/15" />}
                  <span className="w-11 h-11 rounded-full bg-[#101719] text-[#F5A900] font-label font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                  <span className="pt-1.5">
                    <span className="block font-label font-bold text-lg">{s.title}</span>
                    <span className="block mt-1 text-sm leading-relaxed text-[#5C6661]">{s.body}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex items-start gap-3 rounded-2xl bg-[#F5A900]/10 border border-[#F5A900]/30 p-4 text-sm text-[#5A4300]">
              <ClipboardCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
              Submitting an enquiry starts the conversation — it does not grant dealership status.
            </div>
          </div>
        </section>

        {/* Form */}
        <section id="apply" className="scroll-mt-24 bg-[#EAE4D6]/60 border-y border-[#101719]/5">
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 lg:sticky lg:top-28 self-start">
              <p className="eyebrow text-[#087B45]">Dealership enquiry</p>
              <h2 className="display-wide text-[clamp(1.6rem,3vw,2.5rem)] leading-tight mt-3">Apply for a dealership</h2>
              <p className="mt-4 text-[#5C6661] leading-relaxed">Tell us about yourself, your business and where you would like to operate. Fields marked * are required.</p>
              <div className="mt-8 rounded-[24px] overflow-hidden border border-[#101719]/10 aspect-[4/3] hidden lg:block">
                <Picture sizes="(min-width: 1024px) 33vw, 100vw" src="/assets/lifestyle/tunwal-riders-country-road.webp" alt="Riders on Tunwal electric scooters" loading="lazy" className="w-full h-full object-cover" />
              </div>
              <p className="mt-5 flex items-center gap-2 text-sm text-[#5C6661]"><MapPin className="w-4 h-4" aria-hidden="true" /> Applications from across India are welcome.</p>
            </div>
            <div className="lg:col-span-8">
              <DealerForm />
            </div>
          </div>
        </section>

        {/* 6 — FAQs */}
        <section className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <p className="eyebrow text-[#087B45] text-center">FAQs</p>
          <h2 className="display-wide text-[clamp(1.6rem,3vw,2.5rem)] leading-tight mt-3 text-center">Dealership questions, answered</h2>
          <div className="mt-10 space-y-3">
            {FAQS.map((f, i) => (
              <details key={f.question} open={i === 0} className="group rounded-2xl bg-white border border-[#101719]/10 open:border-[#087B45]/30 open:shadow-sm">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-5 [&::-webkit-details-marker]:hidden">
                  <span className="font-label font-semibold text-[15px] sm:text-base">{f.question}</span>
                  <span className="w-8 h-8 rounded-full bg-[#EAE4D6] group-open:bg-[#101719] group-open:text-[#F5A900] flex items-center justify-center shrink-0 transition">
                    <Plus className="w-4 h-4 transition-transform group-open:rotate-45" aria-hidden="true" />
                  </span>
                </summary>
                <p className="px-6 pb-5 -mt-1 text-sm leading-relaxed text-[#5C6661]">
                  {f.answer}
                  {i === FAQS.length - 1 && (
                    <> <Link href="/contact" className="underline underline-offset-2 hover:text-[#087B45]">Contact us</Link>.</>
                  )}
                </p>
              </details>
            ))}
          </div>
          <div className="mt-10 text-center">
            <a href="#apply" className="btn-forest">Apply for Dealership <ArrowRight className="w-4 h-4" /></a>
          </div>
        </section>
      </div>
    </>
  );
}
