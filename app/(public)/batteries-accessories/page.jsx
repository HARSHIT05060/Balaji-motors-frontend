import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { ArrowUpRight, MessageCircle, Phone, PlugZap, Puzzle, RefreshCw, ScanSearch } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import ProductCard from '@/components/ProductCard';
import { getWhatsAppUrl } from '@/utils/format';
import { PART_COUNT, PART_GROUPS, partImage } from '@/lib/parts';
import Picture from '@/components/Picture';
import { showroomPhones } from '@/lib/brand';

export const metadata = {
  ...pageMeta({
    title: "Spare Parts, Batteries & Accessories",
    description: "Genuine Tunwal spare parts — converters, harnesses, switches, brake parts, cables, seats, mirrors and more — plus replacement batteries and chargers at Balaji EV Motors, Surat.",
    path: '/batteries-accessories'
  })
};

const OFFER = [
  { icon: RefreshCw, title: 'Replacement batteries', text: 'Lead-acid packs matched to your vehicle’s system voltage and capacity — fitted and checked by our technicians.' },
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
  const wa = getWhatsAppUrl(s.whatsappNumber, 'Hello Balaji EV Motors, I need a spare part / battery / charger for my electric vehicle.');
  const askFor = (name) => getWhatsAppUrl(s.whatsappNumber, `Hello Balaji EV Motors, I need a ${name} for my Tunwal scooter. Model: `);

  return (
    <div className="bg-[#F4F1E9] text-[#101719]">
      <PageHero
        eyebrow="Parts & add-ons"
        title="Spare parts, batteries & accessories"
        subtitle="Genuine spare parts, replacement batteries and chargers for your Tunwal — fitted and checked by the people who service it."
        image="/assets/lifestyle/tunwal-rider-home.webp"
        crumbs={[{ label: 'Parts & Accessories' }]}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#spare-parts" className="btn-lime">See spare parts <ArrowUpRight className="w-4 h-4" /></a>
          <a href="#enquire" className="btn-outline-light">Ask for a quote</a>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline-light"><MessageCircle className="w-4 h-4" /> WhatsApp</a>}
        </div>
      </PageHero>

      <section id="spare-parts" className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-10 pb-16 scroll-mt-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="eyebrow text-[#087B45] mb-3">Spare parts</p>
            <h2 className="display-wide text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight">Genuine parts for your Tunwal</h2>
            <p className="text-[15px] text-[#4A5356] leading-relaxed mt-3 max-w-2xl">
              {PART_COUNT} parts we keep for the Tunwal range. Tell us your model and we&apos;ll confirm the right part, price and availability — and fit it at our workshop if you like.
            </p>
          </div>
          <nav aria-label="Part groups" className="flex flex-wrap gap-2">
            {PART_GROUPS.map((g) => (
              <a key={g.key} href={`#parts-${g.key}`} className="px-3.5 py-2 rounded-full border border-[#101719]/15 text-xs font-semibold hover:bg-[#101719] hover:text-white transition">{g.title}</a>
            ))}
          </nav>
        </div>

        <div className="space-y-12">
          {PART_GROUPS.map((g) => (
            <div key={g.key} id={`parts-${g.key}`} className="scroll-mt-28">
              <h3 className="font-label text-[11px] uppercase tracking-[0.2em] text-[#5E6466] mb-4">{g.title}</h3>
              <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                {g.parts.map((part) => {
                  const ask = askFor(part.name);
                  return (
                    <li key={part.name} className="group rounded-[22px] bg-white border border-[#101719]/[0.08] overflow-hidden flex flex-col hover:border-[#101719]/20 hover:shadow-[0_24px_50px_-30px_rgba(16,23,25,0.35)] transition">
                      <div className="relative aspect-[4/3] bg-white border-b border-[#101719]/[0.06]">
                        <Picture src={partImage(part.slug)} alt={`${part.name} — Tunwal spare part`} loading="lazy" sizes="(min-width: 1280px) 15vw, (min-width: 1024px) 20vw, (min-width: 640px) 28vw, 44vw" className="absolute inset-0 w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-[1.05]" />
                      </div>
                      <div className="p-4 flex flex-col gap-2 flex-1">
                        <p className="font-semibold text-sm leading-snug">{part.name}</p>
                        <a
                          href={ask || '#enquire'}
                          {...(ask ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                          className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-[#087B45] hover:gap-1.5 transition-all"
                        >
                          Ask for this part <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className="text-xs text-[#5E6466] mt-8">Photos show the part type; the exact fit depends on your model and year. We confirm the right part before you buy.</p>
      </section>

      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-6 pb-20">
        <p className="eyebrow text-[#087B45] mb-6">Batteries, chargers &amp; service</p>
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
              Include the model (and battery, if you know it) and the part you need. We&apos;ll confirm the right part, price and availability — prices vary by model, so we quote per vehicle.
            </p>
            {showroomPhones(s).length > 0 && (
              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-6">
                {showroomPhones(s).map((p) => (
                  <a key={p.tel} href={p.tel} className="inline-flex items-center gap-2 font-semibold whitespace-nowrap"><Phone className="w-4 h-4 text-[#087B45]" /> {p.display}</a>
                ))}
              </div>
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
