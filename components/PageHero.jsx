import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import Picture from '@/components/Picture';

/**
 * Shared dark page header for inner pages. Sits under the transparent site
 * header, ends in a rounded lip so the cream body slides up over it.
 */
export default function PageHero({ eyebrow, title, subtitle, image, imageAlt = '', crumbs = [], children, lip = '#F4F1E9' }) {
  return (
    <section className="relative overflow-hidden bg-[#0A0F10] text-white pt-[calc(7rem+var(--bev-bar))] sm:pt-[calc(8rem+var(--bev-bar))] pb-16 sm:pb-20">
      {image ? (
        <>
          <Picture src={image} alt={imageAlt} className="absolute inset-0 w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0F10] via-[#0A0F10]/85 to-[#0A0F10]/30" />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_70%_0%,#000,transparent_70%)]"
        />
      )}
      <div aria-hidden="true" className="absolute -top-40 right-[-10%] w-[620px] h-[620px] rounded-full bg-[#F5A900]/10 blur-[120px]" />
      <div aria-hidden="true" className="absolute -bottom-52 left-[-10%] w-[520px] h-[520px] rounded-full bg-[#087B45]/15 blur-[120px]" />

      <div className="relative max-w-[1400px] mx-auto px-5 sm:px-8">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-[11px] font-label uppercase tracking-[0.2em] text-white/45">
            <li><Link href="/" className="hover:text-white transition">Home</Link></li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1.5">
                <ChevronRight className="w-3 h-3" aria-hidden="true" />
                {c.href ? <Link href={c.href} className="hover:text-white transition">{c.label}</Link> : <span aria-current="page" className="text-white/75">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && (
          <p className="flex items-center gap-3 eyebrow text-[#F5A900] mb-4">
            <span className="tri-stripe" aria-hidden="true"><i /><i /><i /></span>
            {eyebrow}
          </p>
        )}
        <h1 className="display-x text-[clamp(1.85rem,min(3.6vw,7.5vh),3.25rem)] leading-[0.98] max-w-4xl">{title}</h1>
        {subtitle && <p className="mt-5 text-white/70 text-base sm:text-lg max-w-2xl leading-relaxed">{subtitle}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
      {lip && <div aria-hidden="true" style={{ background: lip }} className="absolute inset-x-0 bottom-0 h-8 rounded-t-[32px] sm:rounded-t-[48px]" />}
    </section>
  );
}
