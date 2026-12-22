import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { ArrowUpRight, BatteryCharging, MessageCircle, Phone, PlugZap, Puzzle, RefreshCw, ScanSearch } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import ProductCard from '@/components/ProductCard';
import { getWhatsAppUrl } from '@/utils/format';

export const metadata = {
  ...pageMeta({
    title: "Batteries, Chargers & Accessories",
    description: "Replacement batteries, lithium-ion upgrades, chargers, battery health checks and genuine accessories for Tunwal electric vehicles at Balaji EV Motors.",
    path: '/batteries-accessories'
  })
};

const OFFER = [
  { icon: RefreshCw, title: 'Replacement batteries', text: 'Lead-acid and lithium-ion packs matched to your vehicle’s system voltage and capacity — fitted and checked by our technicians.' },
  { icon: BatteryCharging, title: 'Lithium-ion builds', text: 'Several Tunwal models are offered with a 30 Ah lithium-ion pack that charges in about 4–5 hours. Ask which applies to your model.' },
  { icon: ScanSearch, title: 'Battery health check', text: 'A check of your pack and charger, with honest advice on whether it needs care, repair or replacement.' },
  { icon: PlugZap, title: 'Chargers', text: 'The right charger for your battery, and guidance on safe home charging from a standard socket.' },
  { icon: Puzzle, title: 'Genuine accessories', text: 'Accessories fitted so they don’t affect your warranty or safety — ask what’s available for your model.' }
];

export default async function BatteriesAccessoriesPage() {
  const [pRes, sRes] = await Promise.all([
    publicApi.getProducts({ productType: 'battery', limit: 30 }).catch(() => null),
    publicApi.getSettings().catch(() => null)
  ]);
  const aRes = await publicApi.getProducts({ productType: 'accessory', limit: 30 }).catch(() => null);
  const products = [...(pRes?.data || []), ...(aRes?.data || [])];
  const s = sRes?.data?.settings || {};
  const wa = getWhatsAppUrl(s.whatsappNumber, 'Hello Balaji EV Motors, I need a battery / charger / accessory for my electric vehicle.');

  return (
    <div className="bg-[#F4F1E9] text-[#101719]">
      <PageHero
        eyebrow="Energy & add-ons"
        title="Batteries, chargers & accessories"
        subtitle="Replacement packs, lithium-ion upgrades, chargers and genuine accessories for your Tunwal — with advice from the people who service it."
        image="/assets/lifestyle/tunwal-rider-home.webp"
        crumbs={[{ label: 'Batteries & Accessories' }]}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#enquire" className="btn-lime">Ask for a quote <ArrowUpRight className="w-4 h-4" /></a>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline-light"><MessageCircle className="w-4 h-4" /> WhatsApp</a>
        </div>
      </PageHero>

      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-10 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {OFFER.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-[24px] bg-white border border-[#101719]/[0.08] p-7">
              <span className="w-11 h-11 rounded-2xl bg-[#101719] text-[#F5A900] flex items-center justify-center mb-5"><Icon className="w-5 h-5" /></span>
              <h2 className="display-wide text-lg mb-2">{title}</h2>
              <p className="text-sm text-[#4A5356] leading-relaxed">{text}</p>
            </article>
          ))}
          <Link href="/service-support" className="group rounded-[24px] bg-[#087B45] text-white p-7 flex flex-col justify-between">
            <span className="font-label text-[11px] uppercase tracking-[0.2em] text-white/70">Service</span>
            <span className="display-wide text-xl mt-6">Book a battery health check <ArrowUpRight className="inline w-5 h-5 transition-transform group-hover:rotate-45" /></span>
          </Link>
        </div>

        {products.length > 0 && (
          <div className="mt-16">
            <p className="eyebrow text-[#087B45] mb-6">In stock</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}
      </section>

      <section id="enquire" className="bg-white">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="eyebrow text-[#087B45] mb-3">Get a quote</p>
            <h2 className="display-wide text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight">Tell us your vehicle and what you need</h2>
            <p className="text-[15px] text-[#4A5356] leading-relaxed mt-4">
              Include the model (and battery, if you know it). We&apos;ll confirm the right part, price and availability — battery prices vary with chemistry and capacity, so we quote per vehicle.
            </p>
            {s.contactPhone && (
              <a href={`tel:${s.contactPhone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-2 mt-6 font-semibold"><Phone className="w-4 h-4 text-[#087B45]" /> {s.contactPhone}</a>
            )}
          </div>
          <div className="lg:col-span-7">
            <ContactForm source="contact_form" />
          </div>
        </div>
      </section>
    </div>
  );
}
