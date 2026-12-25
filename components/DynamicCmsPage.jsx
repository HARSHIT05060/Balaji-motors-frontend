import Link from 'next/link';
import { ArrowUpRight, BatteryCharging, Calendar, CheckCircle2, Compass, MessageCircle, ShieldCheck, Users, Wrench, Zap } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Picture from '@/components/Picture';

const ICONS = { compass: Compass, users: Users, calendar: Calendar, wrench: Wrench, 'battery-charging': BatteryCharging, 'shield-check': ShieldCheck, zap: Zap };

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/**
 * Tiny, safe text formatter for CMS copy (no HTML injection):
 *   "## Heading" / "### Sub" / "- item" lists / blank line = new paragraph.
 */
function parseRich(text = '') {
  const blocks = [];
  let list = null;
  let para = [];
  const flushPara = () => {
    if (para.length) blocks.push({ t: 'p', text: para.join(' ') });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push({ t: 'ul', items: list });
    list = null;
  };
  String(text).split(/\r?\n/).forEach((raw) => {
    const line = raw.trim();
    if (!line) { flushPara(); flushList(); return; }
    if (line.startsWith('## ')) { flushPara(); flushList(); blocks.push({ t: 'h2', text: line.slice(3) }); return; }
    if (line.startsWith('### ')) { flushPara(); flushList(); blocks.push({ t: 'h3', text: line.slice(4) }); return; }
    if (/^[-•]\s+/.test(line)) { flushPara(); (list ||= []).push(line.replace(/^[-•]\s+/, '')); return; }
    flushList();
    para.push(line);
  });
  flushPara();
  flushList();
  return blocks;
}

export function RichText({ text, className = '' }) {
  const blocks = parseRich(text);
  return (
    <div className={`space-y-4 text-[#3A4548] leading-relaxed ${className}`}>
      {blocks.map((b, i) => {
        if (b.t === 'h2') return <h2 key={i} id={slugify(b.text)} className="scroll-mt-28 pt-6 first:pt-0 font-serif-display text-2xl sm:text-[1.6rem] text-[#101719]">{b.text}</h2>;
        if (b.t === 'h3') return <h3 key={i} className="pt-2 font-semibold text-[#101719]">{b.text}</h3>;
        if (b.t === 'ul')
          return (
            <ul key={i} className="space-y-2.5">
              {b.items.map((it, j) => (
                <li key={j} className="flex gap-3">
                  <CheckCircle2 className="w-4 h-4 mt-1 shrink-0 text-[#087B45]" aria-hidden="true" />
                  <span>{it}</span>
                </li>
              ))}
            </ul>
          );
        return <p key={i}>{b.text}</p>;
      })}
    </div>
  );
}

export function headingsOf(text) {
  return parseRich(text).filter((b) => b.t === 'h2').map((b) => ({ id: slugify(b.text), label: b.text }));
}

export function CmsSection({ sec }) {
  const items = (sec.items || []).filter((it) => it.title || it.description || it.value);
  const head = (sec.heading || sec.subtitle) && (
    <div className="max-w-2xl mb-8">
      {sec.heading && <h2 className="font-serif-display text-[clamp(1.6rem,2.6vw,2.25rem)] text-[#101719] leading-tight">{sec.heading}</h2>}
      {sec.subtitle && <p className="mt-3 text-[#5C6661]">{sec.subtitle}</p>}
    </div>
  );
  const cta = sec.ctaText && (
    <Link href={sec.ctaUrl || '/contact'} className="btn-forest mt-7">
      {sec.ctaText} <ArrowUpRight className="w-4 h-4" />
    </Link>
  );

  if (sec.type === 'cta') {
    return (
      <section className="relative overflow-hidden rounded-[28px] bg-[#101719] text-white p-8 sm:p-12">
        <div aria-hidden="true" className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-[#F5A900]/15 blur-3xl" />
        <div className="relative max-w-2xl">
          {sec.heading && <h2 className="font-serif-display text-[clamp(1.6rem,2.6vw,2.25rem)] leading-tight">{sec.heading}</h2>}
          {(sec.subtitle || sec.body) && <p className="mt-3 text-white/70">{sec.subtitle || sec.body}</p>}
          {sec.ctaText && (
            <Link href={sec.ctaUrl || '/contact'} className="btn-lime mt-7">
              {sec.ctaText} <ArrowUpRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </section>
    );
  }

  if (sec.type === 'image_text' && sec.image?.url) {
    return (
      <section className="grid lg:grid-cols-2 gap-8 lg:gap-14 items-center">
        <div className="rounded-[28px] overflow-hidden aspect-[4/3] bg-[#101719]">
          <Picture src={sec.image.url} alt={sec.image.alt || sec.heading || ''} className="w-full h-full object-cover" loading="lazy" />
        </div>
        <div>
          {head}
          {sec.body && <RichText text={sec.body} />}
          {cta}
        </div>
      </section>
    );
  }

  if ((sec.type === 'feature_grid' || sec.type === 'stats') && items.length) {
    return (
      <section>
        {head}
        <div className={`grid gap-4 sm:gap-5 ${items.length % 3 === 0 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {items.map((it, i) => {
            const Icon = ICONS[it.icon] || [Zap, ShieldCheck, Wrench, BatteryCharging, Users, Compass][i % 6];
            return (
              <article key={i} className="spotlight-border rounded-[24px] bg-white border border-[#101719]/10 p-6 sm:p-7 h-full">
                {sec.type === 'stats' && it.value ? (
                  <p className="display-x text-3xl text-[#101719] mb-2">{it.value}</p>
                ) : (
                  <span className="mb-5 inline-flex w-11 h-11 rounded-2xl bg-[#101719] text-[#F5A900] items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                )}
                <h3 className="font-semibold text-[1.05rem] text-[#101719] mb-1.5">{it.title}</h3>
                {it.description && <p className="text-sm text-[#5C6661] leading-relaxed">{it.description}</p>}
              </article>
            );
          })}
        </div>
        {sec.body && <RichText text={sec.body} className="mt-6" />}
        {cta}
      </section>
    );
  }

  return (
    <section className="rounded-[28px] bg-white border border-[#101719]/10 p-7 sm:p-10">
      {head}
      {sec.body && <RichText text={sec.body} />}
      {sec.type === 'list' && items.length > 0 && (
        <ul className="mt-4 space-y-2.5">
          {items.map((it, i) => (
            <li key={i} className="flex gap-3 text-[#3A4548]">
              <CheckCircle2 className="w-4 h-4 mt-1 shrink-0 text-[#087B45]" aria-hidden="true" />
              <span><b className="text-[#101719]">{it.title}</b>{it.description ? ` — ${it.description}` : ''}</span>
            </li>
          ))}
        </ul>
      )}
      {cta}
    </section>
  );
}

/**
 * Generic CMS-driven page (policies and any custom page from Admin > Website Pages).
 * Long documents with "## " headings get an "On this page" sidebar.
 */
export default function DynamicCmsPage({ page, fallbackTitle = 'Page', fallbackContent = '', crumbs, eyebrow: eyebrowFallback = 'Balaji EV Motors', updated = true }) {
  const title = page?.title || fallbackTitle;
  const content = page?.content || fallbackContent;
  const toc = headingsOf(content);
  const isDoc = toc.length >= 2;
  const updatedAt = page?.updatedAt ? new Date(page.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : null;

  return (
    <div className="bg-[#F4F1E9]">
      <PageHero eyebrow={page?.eyebrow || eyebrowFallback} title={title} subtitle={page?.subtitle} image={page?.heroImage?.url} crumbs={crumbs || [{ label: title }]} />

      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-6 pb-20 sm:pb-28">
        <div className={isDoc ? 'grid lg:grid-cols-[240px_minmax(0,1fr)_280px] gap-8 xl:gap-12 items-start' : 'max-w-4xl mx-auto'}>
          {isDoc && (
            <nav aria-label="On this page" className="hidden lg:block sticky top-28">
              <p className="eyebrow text-[#5C6661] mb-4">On this page</p>
              <ol className="space-y-1 border-l border-[#101719]/10">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="block -ml-px pl-4 py-1.5 text-sm text-[#5C6661] border-l border-transparent hover:border-[#F5A900] hover:text-[#101719] transition">
                      {h.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="space-y-10 min-w-0">
            {content && (
              <article className="rounded-[28px] bg-white border border-[#101719]/10 p-7 sm:p-12">
                {updated && updatedAt && isDoc && <p className="mb-6 text-xs font-label uppercase tracking-[0.18em] text-[#5C6661]">Last updated · {updatedAt}</p>}
                <RichText text={content} className="text-[0.95rem] sm:text-base" />
              </article>
            )}
            {page?.sections?.map((sec, idx) => <CmsSection key={idx} sec={sec} />)}
          </div>

          {isDoc && (
            <aside className="lg:sticky lg:top-28 rounded-[24px] bg-[#101719] text-white p-7">
              <MessageCircle className="w-6 h-6 text-[#F5A900] mb-4" aria-hidden="true" />
              <h2 className="font-semibold text-lg mb-2">Questions about this policy?</h2>
              <p className="text-sm text-white/65 leading-relaxed mb-6">Our showroom team will explain anything here in plain language.</p>
              <Link href="/contact" className="btn-lime w-full justify-center">
                Contact us <ArrowUpRight className="w-4 h-4" />
              </Link>
              <div className="mt-6 pt-6 border-t border-white/10 space-y-2 text-sm">
                {[
                  ['Privacy Policy', '/privacy-policy'],
                  ['Terms & Conditions', '/terms-and-conditions'],
                  ['Warranty Policy', '/warranty-policy'],
                  ['Delivery Policy', '/delivery-policy']
                ].map(([l, h]) => (
                  <Link key={h} href={h} className="flex items-center justify-between text-white/60 hover:text-white transition">
                    {l} <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
