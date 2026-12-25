'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight, BatteryCharging, Calendar, Check, ChevronRight, Download, Gauge, MessageCircle,
  Minus, Phone, Play, PlugZap, Plus, Route, Scale, ShieldCheck, Store
} from 'lucide-react';
import ProductGalleryViewer from '@/components/ProductGalleryViewer';
import ProductCard from '@/components/ProductCard';
import ProductStage from '@/components/ProductStage';
import EMICalculator from '@/components/EMICalculator';
import SavingsCalculator from '@/components/SavingsCalculator';
import EnquiryModal from '@/components/EnquiryModal';
import { useSite } from '@/context/SiteContext';
import { useCompare } from '@/context/CompareContext';
import { formatDate, formatINR, getWhatsAppUrl, getYoutubeEmbedUrl } from '@/utils/format';
import { colours, configurations, priceFrom, rangeText } from '@/utils/product';
import { showroomPhones } from '@/lib/brand';

const UNAVAILABLE = 'Not published by the manufacturer';

function SectionHead({ eyebrow, title, light = false, children }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
      <div>
        <p className={`eyebrow mb-3 ${light ? 'text-[#F5A900]' : 'text-[#087B45]'}`}>{eyebrow}</p>
        <h2 className="display-wide text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export default function ProductDetailClient({ product, related = [] }) {
  const { settings = {} } = useSite();
  const compare = useCompare();
  const builds = configurations(product);
  const [buildIdx, setBuildIdx] = useState(0);
  const [enquire, setEnquire] = useState(null); // intent string when open
  const [openFaq, setOpenFaq] = useState(0);

  const build = builds[buildIdx] || null;
  const ks = product.keySpecs || {};
  const price = build?.exShowroomPrice || priceFrom(product);
  const range = build?.rangeKm ? `${build.rangeKm} km` : rangeText(product);
  const speed = build?.topSpeedKmph || ks.maxSpeed;
  const battery = build ? `${build.batteryType} · ${build.batteryCapacity}` : [ks.batteryType, ks.batteryCapacity].filter(Boolean).join(' · ');
  const charge = build?.chargingTime || ks.chargingTime;

  const images = useMemo(() => [...(product.images || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)), [product.images]);
  const finishes = useMemo(() => colours(product), [product]);
  const [finishIdx, setFinishIdx] = useState(0);
  const finish = finishes[finishIdx] || null;
  // a colour picked on a product card arrives as ?colour=<name>
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get('colour');
    const i = want ? finishes.findIndex((f) => f.name.toLowerCase() === want.toLowerCase()) : -1;
    if (i > 0) setFinishIdx(i);
  }, [finishes]);
  const views = finish?.own ? finish.images : images.filter((i) => i.type !== 'detail');
  const details = images.filter((i) => i.type === 'detail');

  const waUrl = getWhatsAppUrl(
    settings?.whatsappNumber,
    `Hello Balaji EV Motors, I'm interested in the Tunwal ${product.name}${build ? ` (${build.name})` : ''}${finishes.length > 1 && finish ? ` in ${finish.name}` : ''}. Please share the on-road price and availability.`
  );
  const phone = showroomPhones(settings)[0];

  const quick = [
    { icon: Route, label: 'Range (claimed)', value: range },
    { icon: Gauge, label: 'Top speed', value: speed ? `${speed} km/h` : '' },
    { icon: BatteryCharging, label: 'Battery', value: battery },
    { icon: PlugZap, label: 'Full charge', value: charge }
  ].filter((q) => q.value);

  const specGroups = useMemo(() => {
    const extra = Object.fromEntries((product.specifications || []).map((s) => [s.label, `${s.value}${s.unit ? ` ${s.unit}` : ''}`]));
    const rows = [
      ['Performance', [
        ['Top speed', ks.maxSpeed ? `${ks.maxSpeed} km/h` : ''],
        ['Range (claimed)', rangeText(product)],
        ['Motor', ks.motorType],
        ['Motor power', ks.motorPower || UNAVAILABLE],
        ['System voltage', ks.operatingVoltage]
      ]],
      ['Battery & charging', [
        ['Battery options', extra['Battery options'] || ks.batteryType],
        ['Capacity', ks.batteryCapacity],
        ['Charging time', ks.chargingTime],
        ['Charging', 'Standard household socket']
      ]],
      ['Chassis', [
        ['Brakes', ks.brakeType],
        ['Wheels & tyres', ks.tyreType],
        ['Load capacity', ks.loadCapacity],
        ['Reverse gear', extra['Reverse gear']],
        ['Kerb weight', ks.weight || UNAVAILABLE]
      ]],
      ['Ownership', [
        ['Segment', product.segment || extra.Segment],
        ['Licence & registration', ks.licenceRequired],
        ['Warranty', ks.warranty]
      ]]
    ];
    return rows.map(([g, r]) => [g, r.filter(([, v]) => v)]).filter(([, r]) => r.length);
  }, [product, ks]);

  const source = product.dataSource || {};

  return (
    <div className="bg-[#F4F1E9] min-h-screen">
      {/* ── hero ─────────────────────────────────────────────── */}
      <section className="relative bg-[#0A0F10] text-white pt-[calc(6rem+var(--bev-bar))] sm:pt-[calc(7rem+var(--bev-bar))] pb-14 sm:pb-20 overflow-hidden">
        <div aria-hidden="true" className="absolute -left-40 top-10 w-[50vw] h-[50vw] rounded-full bg-[#087B45]/[0.10] blur-[140px]" />
        <div className="relative max-w-[1400px] mx-auto px-5 sm:px-8">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-[11px] font-label uppercase tracking-[0.2em] text-white/45">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li className="flex items-center gap-1.5"><ChevronRight className="w-3 h-3" /><Link href="/electric-vehicles" className="hover:text-white">Electric vehicles</Link></li>
              {product.category && (
                <li className="flex items-center gap-1.5"><ChevronRight className="w-3 h-3" /><Link href={`/categories/${product.category.slug}`} className="hover:text-white">{product.category.name}</Link></li>
              )}
              <li className="flex items-center gap-1.5"><ChevronRight className="w-3 h-3" /><span aria-current="page" className="text-white/75">{product.name}</span></li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7">
              <ProductGalleryViewer images={views} productName={`Tunwal ${product.name}${finish ? ` in ${finish.name}` : ''}`} />
            </div>

            <div className="lg:col-span-5 lg:pt-2">
              <p className="font-label text-[11px] tracking-[0.24em] uppercase text-[#F5A900]">Tunwal E-Motors · {product.category?.name}</p>
              <h1 className="display-x text-[clamp(2.2rem,4.4vw,3.8rem)] leading-[0.95] mt-3">{product.name}</h1>
              <p className="text-white/70 text-[15px] mt-3">{product.shortDescription}</p>

              {price > 0 ? (
                <div className="mt-6 flex items-end gap-3 flex-wrap">
                  <div>
                    <p className="text-[10px] font-label uppercase tracking-[0.2em] text-white/50">{build && builds.length > 1 ? `${build.name} · ex-showroom` : 'Ex-showroom price'}</p>
                    <p className="display-wide text-3xl sm:text-4xl mt-1">{formatINR(price)}</p>
                  </div>
                  <p className="text-xs text-white/45 pb-1.5">On-road price varies — ask us</p>
                </div>
              ) : (
                <p className="mt-6 text-sm text-white/60">Call, WhatsApp or visit the showroom for the current price and offers.</p>
              )}

              {finishes.length > 0 && (
                <div className="mt-6">
                  <p className="text-[10px] font-label uppercase tracking-[0.2em] text-white/50 mb-2">
                    {finishes.length > 1 ? 'Choose colour' : 'Colour'} · <span className="text-white/85">{finish?.name}</span>
                  </p>
                  {finishes.length > 1 && (
                    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Choose a colour">
                      {finishes.map((c, i) => (
                        <button
                          key={c.id}
                          type="button"
                          role="radio"
                          aria-checked={i === finishIdx}
                          onClick={() => setFinishIdx(i)}
                          className={`inline-flex items-center gap-2.5 rounded-full border pl-1.5 pr-4 py-1.5 text-sm transition ${i === finishIdx ? 'border-[#F5A900] bg-[#F5A900]/10' : 'border-white/12 hover:border-white/30'}`}
                        >
                          <span className="w-7 h-7 rounded-full border border-white/25 shadow-inner" style={{ background: c.hex }} aria-hidden="true" />
                          {c.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {builds.length > 1 && (
                <div className="mt-6" role="radiogroup" aria-label="Choose a build">
                  <p className="text-[10px] font-label uppercase tracking-[0.2em] text-white/50 mb-2">Choose build</p>
                  <div className="grid grid-cols-2 gap-2">
                    {builds.map((c, i) => (
                      <button
                        key={c._id || c.name}
                        type="button"
                        role="radio"
                        aria-checked={i === buildIdx}
                        onClick={() => setBuildIdx(i)}
                        className={`text-left rounded-2xl border px-4 py-3 transition ${i === buildIdx ? 'border-[#F5A900] bg-[#F5A900]/10' : 'border-white/12 hover:border-white/30'}`}
                      >
                        <span className="block text-sm font-semibold">{c.name}</span>
                        <span className="block text-xs text-white/55 mt-0.5">{c.batteryType} {c.batteryCapacity} · {c.rangeKm} km{c.exShowroomPrice ? ` · ${formatINR(c.exShowroomPrice)}` : ''}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <dl className="grid grid-cols-2 gap-px rounded-2xl overflow-hidden bg-white/10 mt-6">
                {quick.map((q) => {
                  const Icon = q.icon;
                  return (
                    <div key={q.label} className="bg-[#0F1618] p-4">
                      <dt className="flex items-center gap-1.5 text-[10px] font-label uppercase tracking-[0.16em] text-white/50"><Icon className="w-3.5 h-3.5 text-[#F5A900]" /> {q.label}</dt>
                      <dd className="font-label font-bold text-[15px] mt-1">{q.value}</dd>
                    </div>
                  );
                })}
              </dl>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-6">
                <button type="button" onClick={() => setEnquire('best_price')} className="btn-lime !py-3.5">Get best price <ArrowUpRight className="w-4 h-4" /></button>
                <Link href={`/book-test-ride?vehicle=${product.slug}`} className="btn-outline-light !py-3.5"><Calendar className="w-4 h-4" /> Book a test ride</Link>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-[13px]">
                {waUrl && <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-white/70 hover:text-white"><MessageCircle className="w-4 h-4 text-[#25D366]" /> WhatsApp us</a>}
                {phone && <a href={phone.tel} className="inline-flex items-center gap-1.5 text-white/70 hover:text-white"><Phone className="w-4 h-4" /> Call {phone.display}</a>}
                <button type="button" onClick={() => compare?.toggleCompare(product.slug)} className="inline-flex items-center gap-1.5 text-white/70 hover:text-white">
                  <Scale className="w-4 h-4" /> {compare?.isCompared(product.slug) ? 'Added to compare' : 'Compare'}
                </button>
              </div>

              <p className="flex items-start gap-2 mt-6 pt-5 border-t border-white/10 text-xs text-white/50">
                <Store className="w-4 h-4 shrink-0 text-[#087B45]" />
                Sold, registered for warranty and serviced by Balaji EV Motors — official distributor of Tunwal E-Motors Limited for South Gujarat.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── overview & features ─────────────────────────────── */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="eyebrow text-[#087B45] mb-3">Overview</p>
            <h2 className="display-wide text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight">{product.shortDescription}</h2>
            <p className="text-[15px] text-[#4A5356] leading-relaxed mt-5">{product.description}</p>
          </div>
          <ul className="lg:col-span-6 lg:col-start-7 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
            {(product.highlights || []).map((h) => (
              <li key={h} className="flex items-start gap-3 rounded-2xl bg-white border border-[#101719]/[0.07] p-4 text-sm font-medium">
                <span className="w-6 h-6 rounded-full bg-[#087B45]/10 text-[#087B45] flex items-center justify-center shrink-0"><Check className="w-3.5 h-3.5" /></span>
                {h}
              </li>
            ))}
          </ul>
        </div>

        {details.length > 0 && (
          <div className="mt-14">
            <p className="eyebrow text-[#087B45] mb-5">Details</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {details.map((d) => (
                <figure key={d.url}>
                  <ProductStage src={d.url} alt={d.alt} tone="light" className="aspect-[4/3] rounded-[20px]" pad="p-[6%]" sizes="(min-width: 768px) 24vw, 46vw" />
                  <figcaption className="text-xs text-[#5E6466] mt-2 first-letter:uppercase">{(d.alt || '').split('— ')[1] || ''}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ── specifications ──────────────────────────────────── */}
      <section className="bg-white">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <SectionHead eyebrow="Specifications" title={`Tunwal ${product.name} specifications`}>
            <Link href={`/compare?slugs=${product.slug}`} className="btn-outline-dark !py-2.5 !text-xs self-start"><Scale className="w-3.5 h-3.5" /> Compare with other models</Link>
          </SectionHead>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {specGroups.map(([group, rows]) => (
              <div key={group}>
                <h3 className="font-label text-[11px] uppercase tracking-[0.2em] text-[#5E6466] mb-2">{group}</h3>
                <dl className="divide-y divide-[#101719]/[0.08] border-t border-[#101719]/[0.08]">
                  {rows.map(([k, v]) => (
                    <div key={k} className="py-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 text-sm">
                      <dt className="text-[#5E6466]">{k}</dt>
                      <dd className={`text-right ${v === UNAVAILABLE ? 'text-[#5E6466]/70 italic text-xs self-center' : 'font-semibold'}`}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>

          {builds.length > 1 && (
            <div className="mt-12">
              <h3 className="font-label text-[11px] uppercase tracking-[0.2em] text-[#5E6466] mb-3">{builds.some((c) => c.exShowroomPrice) ? 'Builds & ex-showroom prices' : 'Builds'}</h3>
              <div className="overflow-x-auto rounded-2xl border border-[#101719]/[0.08]">
                <table className="w-full text-sm min-w-[560px]">
                  <thead className="bg-[#F4F1E9] text-left text-[11px] font-label uppercase tracking-[0.14em] text-[#5E6466]">
                    <tr>{['Build', 'Battery', 'Range (claimed)', 'Charging', ...(builds.some((c) => c.exShowroomPrice) ? ['Ex-showroom'] : [])].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-[#101719]/[0.06]">
                    {builds.map((c) => (
                      <tr key={c.name}>
                        <td className="px-4 py-3 font-semibold">{c.name}</td>
                        <td className="px-4 py-3">{c.batteryType} {c.batteryCapacity}</td>
                        <td className="px-4 py-3">{c.rangeKm} km</td>
                        <td className="px-4 py-3">{c.chargingTime}</td>
                        {builds.some((x) => x.exShowroomPrice) && <td className="px-4 py-3 font-semibold">{formatINR(c.exShowroomPrice)}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <p className="text-xs text-[#5E6466] mt-8 max-w-3xl leading-relaxed">
            Specifications{price > 0 ? ' and ex-showroom prices' : ''} as published by {source.manufacturer || 'the manufacturer'}
            {source.verifiedOn ? `, checked ${formatDate(source.verifiedOn)}` : ''}. Range is a manufacturer claim; real-world range depends on load, road, speed and battery care. Specifications may change — please confirm at the showroom.
          </p>
        </div>
      </section>

      {/* ── battery, warranty, costs ─────────────────────────── */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <SectionHead eyebrow="Battery, charging & ownership" title="What it costs to run — and how it's looked after" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="rounded-[24px] bg-[#101719] text-white p-7">
            <BatteryCharging className="w-6 h-6 text-[#F5A900] mb-4" />
            <h3 className="display-wide text-lg mb-2">Battery &amp; charging</h3>
            <p className="text-sm text-white/65 leading-relaxed">{product.batteryChargingInfo}</p>
          </div>
          <div className="rounded-[24px] bg-[#087B45] text-white p-7">
            <ShieldCheck className="w-6 h-6 text-[#F5A900] mb-4" />
            <h3 className="display-wide text-lg mb-2">Warranty</h3>
            <p className="text-sm text-white/75 leading-relaxed">{product.warrantyInfo}</p>
            <Link href="/warranty-policy" className="inline-flex items-center gap-1 text-xs font-semibold mt-4 underline underline-offset-4">Warranty policy</Link>
          </div>
          <div className="rounded-[24px] bg-white border border-[#101719]/[0.08] p-7">
            <Gauge className="w-6 h-6 text-[#087B45] mb-4" />
            <h3 className="display-wide text-lg mb-2">No licence needed</h3>
            <p className="text-sm text-[#4A5356] leading-relaxed">{ks.licenceRequired || 'Ask us about licence and registration requirements.'}</p>
          </div>
        </div>
        <SavingsCalculator voltage={ks.operatingVoltage} capacity={build?.batteryCapacity || ks.batteryCapacity} range={build?.rangeKm || ks.rangeLabel} modelName={`the ${product.name}`} />
      </section>

      {/* ── pricing & finance ───────────────────────────────── */}
      {settings?.emiDefaults?.enabled !== false && price > 0 && (
        <section className="max-w-[1400px] mx-auto px-5 sm:px-8 pb-16 sm:pb-24">
          <SectionHead eyebrow="Pricing & finance" title="Plan your EMI" />
          <EMICalculator key={price} initialPrice={price} defaults={settings?.emiDefaults || {}} />
          <p className="text-xs text-[#5E6466] mt-4 max-w-3xl">
            Calculated on the {build ? `${build.name} ` : ''}ex-showroom price of {formatINR(price)}. Finance is subject to the lender&apos;s approval; we&apos;ll help you compare options at the showroom.
          </p>
        </section>
      )}

      {/* ── videos & downloads ──────────────────────────────── */}
      {(product.videos?.length > 0 || product.brochure?.url) && (
        <section className="bg-[#0A0F10] text-white">
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <SectionHead eyebrow="Watch & download" title={`See the ${product.name}`} light>
              {product.brochure?.url && (
                <a href={product.brochure.url} target="_blank" rel="noopener noreferrer" className="btn-outline-light !py-2.5 !text-xs self-start"><Download className="w-3.5 h-3.5" /> Brochure (PDF)</a>
              )}
            </SectionHead>
            {product.videos?.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {product.videos.map((v) => (
                  <figure key={v.url}>
                    <div className="rounded-[22px] overflow-hidden bg-black aspect-video">
                      <iframe src={getYoutubeEmbedUrl(v.url)} title={v.title || product.name} loading="lazy" className="w-full h-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                    </div>
                    <figcaption className="flex items-center gap-2 text-sm text-white/60 mt-3"><Play className="w-3.5 h-3.5 text-[#F5A900]" /> {v.title} · Tunwal E-Motors</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── FAQs + enquiry ──────────────────────────────────── */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {product.faqs?.length > 0 && (
          <div className="lg:col-span-7">
            <SectionHead eyebrow="Questions" title={`About the ${product.name}`} />
            <div className="space-y-2.5">
              {product.faqs.map((f, i) => (
                <div key={f.question} className="rounded-2xl bg-white border border-[#101719]/[0.08] overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={openFaq === i}
                    onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                    className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 font-semibold text-sm"
                  >
                    {f.question}
                    {openFaq === i ? <Minus className="w-4 h-4 shrink-0" /> : <Plus className="w-4 h-4 shrink-0" />}
                  </button>
                  {openFaq === i && <p className="px-5 pb-5 text-sm text-[#4A5356] leading-relaxed">{f.answer}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
        <aside className={`${product.faqs?.length ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
          <div className="lg:sticky lg:top-28 rounded-[28px] bg-[#101719] text-white overflow-hidden">
            <ProductStage src={views[0]?.url} alt={`Tunwal ${product.name}`} className="h-48" pad="p-[5%]" sizes="(min-width: 1024px) 34vw, 92vw" />
            <div className="p-7">
              <p className="eyebrow text-[#F5A900] mb-2">Enquire</p>
              <h3 className="display-wide text-2xl">Interested in the {product.name}?</h3>
              <p className="text-sm text-white/60 mt-2">Get your on-road price, current offers and a test-ride slot. The model{builds.length > 1 ? ' and build' : ''} you&apos;ve chosen is added to your enquiry.</p>
              <div className="grid gap-2.5 mt-6">
                <button type="button" onClick={() => setEnquire('best_price')} className="btn-lime !py-3.5">Get best price <ArrowUpRight className="w-4 h-4" /></button>
                <button type="button" onClick={() => setEnquire('callback')} className="btn-outline-light !py-3.5">Request a callback</button>
                {waUrl && <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-outline-light !py-3.5"><MessageCircle className="w-4 h-4" /> WhatsApp</a>}
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* ── similar ─────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="bg-[#EAE5D8]">
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <SectionHead eyebrow="Similar models" title="You may also like">
              <Link href="/electric-vehicles" className="btn-outline-dark !py-2.5 !text-xs self-start">All Tunwal models <ArrowUpRight className="w-3.5 h-3.5" /></Link>
            </SectionHead>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.slice(0, 3).map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      <EnquiryModal
        open={!!enquire}
        intent={enquire || 'best_price'}
        product={product}
        configuration={[build?.name, finishes.length > 1 && finish ? `Colour: ${finish.name}` : ''].filter(Boolean).join(' · ')}
        source="product_page"
        onClose={() => setEnquire(null)}
      />
    </div>
  );
}
