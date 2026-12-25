import { DISTRIBUTOR_LINE, TUNWAL_BADGE } from '@/lib/brand';
import Picture from '@/components/Picture';

/**
 * Tunwal badge with the distributor line.
 *  size="sm"  header: badge, with a short label where there's room (labelClass)
 *  size="lg"  hero: large badge, "Official Distributor · South Gujarat / Tunwal E-Motors Limited"
 */
export default function TunwalMark({ size = 'sm', labelClass = '', className = '' }) {
  if (size === 'lg') {
    return (
      <span className={`inline-flex items-center gap-3 sm:gap-4 ${className}`}>
        <Picture sizes="64px"
          src={TUNWAL_BADGE}
          alt="Tunwal"
          width="297"
          height="360"
          className="h-11 sm:h-16 lg:h-[4.5rem] w-auto shrink-0 drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
        />
        <span className="leading-tight">
          <span className="block font-label text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#F5A900]">Official Distributor · South Gujarat</span>
          <span className="block font-label text-[15px] sm:text-[20px] lg:text-[22px] font-extrabold text-white mt-0.5">Tunwal E-Motors Limited</span>
        </span>
        <span className="sr-only">{DISTRIBUTOR_LINE}</span>
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} title={DISTRIBUTOR_LINE}>
      <Picture sizes="40px" src={TUNWAL_BADGE} alt="Tunwal — official distributor" width="297" height="360" className="h-9 md:h-10 w-auto shrink-0" />
      <span className={`leading-[1.15] ${labelClass}`} aria-hidden="true">
        <span className="block font-label text-[8.5px] font-bold uppercase tracking-[0.18em] text-white/55">Official</span>
        <span className="block font-label text-[11px] font-extrabold uppercase tracking-[0.08em] text-white">Distributor</span>
      </span>
    </span>
  );
}
