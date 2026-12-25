import Link from 'next/link';
import Picture from '@/components/Picture';

/**
 * Balaji EV Motors lockup: the official "B" emblem (bolt + wheel) with a
 * wordmark set to match the logo — heavy italic red BALAJI, green EV.
 * variant="light" → for dark backgrounds (tyre/MOTORS rendered white)
 * variant="dark"  → for light backgrounds
 * A logo uploaded in Admin → Settings still takes precedence.
 */
export default function BrandLogo({ logoUrl = '', businessName = 'Balaji EV Motors', variant = 'light', href = '/', size = 'md' }) {
  const onDark = variant !== 'dark';
  const emblemH = size === 'lg' ? 'h-12 md:h-14' : 'h-9 md:h-10';

  const content = logoUrl ? (
    <Picture sizes="160px" src={logoUrl} alt={businessName} className="h-10 md:h-11 w-auto object-contain" />
  ) : (
    <span className="inline-flex items-center gap-2.5 select-none">
      <Picture sizes="120px"
        src={onDark ? '/images/brand/emblem-dark.png' : '/images/brand/emblem.png'}
        alt=""
        width="360"
        height="176"
        className={`${emblemH} w-auto shrink-0`}
      />
      <span className="flex flex-col leading-none">
        <span className="display-x italic text-[16px] md:text-[18px] tracking-[0.01em] text-[#E3121B] [text-shadow:0_1px_0_rgba(0,0,0,0.25)]">
          BALAJI
        </span>
        <span className="flex items-center gap-1.5 mt-[3px]">
          <span className="h-px w-2.5 bg-[#16923A]" />
          <span className="font-label text-[9.5px] md:text-[10px] font-extrabold tracking-[0.2em]">
            <span className="text-[#1AA34A]">EV</span>{' '}
            <span className={onDark ? 'text-white' : 'text-[#101719]'}>MOTORS</span>
          </span>
          <span className="h-px w-2.5 bg-[#16923A]" />
        </span>
      </span>
      <span className="sr-only">{businessName}</span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label={`${businessName} — home`} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
