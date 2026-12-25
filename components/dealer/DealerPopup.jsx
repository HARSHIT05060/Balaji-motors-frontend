'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Handshake, X } from 'lucide-react';
import { onIntroDone } from '@/lib/intro';
import { DEALER_APPLIED_KEY, DEALER_PATH, POPUP_DISMISSED_KEY } from '@/lib/dealer';
import Picture from '@/components/Picture';

const DELAY_MS = 8000; // of visible time after the page (and any intro) is on screen
const MAX_INTRO_WAIT_MS = 10000; // the intro's own CSS failsafe removes it at 7.4s

const read = (store, key) => {
  try { return window[store].getItem(key); } catch (_) { return null; }
};
const write = (store, key, value) => {
  try { window[store].setItem(key, value); } catch (_) { /* storage blocked */ }
};

// Another dialog (mobile menu, enquiry form, lightbox, compare…) or a scroll lock means "busy".
const otherModalOpen = (self) =>
  [...document.querySelectorAll('[role="dialog"][aria-modal="true"], [role="alertdialog"]')].some((el) => el !== self && el.offsetParent !== null) ||
  document.body.style.overflow === 'hidden';

/**
 * "Interested in becoming an EV dealer?" — appears once per browser session, a few seconds
 * after the page (and the homepage intro) is visible. Never on the dealer page, never on top
 * of another dialog, never again after the visitor applies.
 */
export default function DealerPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const dialog = useRef(null);
  const primary = useRef(null);
  const returnFocus = useRef(null);
  const elapsed = useRef(0); // visible ms so far, kept across client-side navigation
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  const eligible = () =>
    pathRef.current !== DEALER_PATH && !pathRef.current.startsWith('/admin') && !read('sessionStorage', POPUP_DISMISSED_KEY) && !read('localStorage', DEALER_APPLIED_KEY);

  // Count visible time once nothing covers the page; open when the delay is reached.
  useEffect(() => {
    if (open || !eligible()) return undefined;
    let tick;
    let started = false;
    let last = 0;
    const start = () => {
      if (started) return;
      started = true;
      last = performance.now();
      tick = setInterval(() => {
        const now = performance.now();
        if (!document.hidden) elapsed.current += now - last;
        last = now;
        if (elapsed.current < DELAY_MS || !eligible()) return;
        if (otherModalOpen(dialog.current)) return; // try again next tick
        clearInterval(tick);
        returnFocus.current = document.activeElement;
        write('sessionStorage', POPUP_DISMISSED_KEY, 'shown');
        setOpen(true);
      }, 500);
    };
    const stopWaiting = onIntroDone(start);
    const failsafe = setTimeout(start, MAX_INTRO_WAIT_MS);
    return () => {
      stopWaiting();
      clearTimeout(failsafe);
      clearInterval(tick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pathname]);

  const close = (reason = 'dismissed') => {
    write('sessionStorage', POPUP_DISMISSED_KEY, reason);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return finish();
    setLeaving(true);
    setTimeout(finish, 220);
  };
  const finish = () => {
    setOpen(false);
    setLeaving(false);
    if (returnFocus.current?.focus) returnFocus.current.focus({ preventScroll: true });
  };

  // Navigating to the dealer page closes it.
  useEffect(() => {
    if (open && pathname === DEALER_PATH) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Focus, Esc, simple focus trap, no page scroll behind.
  useEffect(() => {
    if (!open) return undefined;
    primary.current?.focus({ preventScroll: true });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab' || !dialog.current) return;
      const f = dialog.current.querySelectorAll('a[href], button:not([disabled])');
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return (
    <div
      className={`dealer-pop fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-6 ${leaving ? 'is-leaving' : ''}`}
      onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
    >
      <div aria-hidden="true" className="dealer-pop-backdrop absolute inset-0 bg-[#05080A]/70 backdrop-blur-[3px]" />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dealer-pop-title"
        aria-describedby="dealer-pop-text"
        className="dealer-pop-card relative w-full sm:max-w-[860px] rounded-t-[28px] sm:rounded-[28px] overflow-hidden bg-[#0B1112] text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] border border-white/10 grid sm:grid-cols-[1.05fr_1fr]"
      >
        {/* visual: real Tunwal photograph */}
        <div className="relative h-44 sm:h-auto sm:min-h-[400px] overflow-hidden">
          <Picture sizes="(min-width: 768px) 420px, 92vw"
            src="/assets/lifestyle/tunwal-riders-country-road.webp"
            alt="Riders on Tunwal electric scooters"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-[#0B1112]/10 via-transparent to-[#0B1112]/85 sm:to-[#0B1112]" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0B1112] via-transparent to-transparent sm:hidden" />
          <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-[#0B1112]/75 backdrop-blur px-3 py-1.5 font-label text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5A900] border border-[#F5A900]/30">
            <Handshake className="w-3.5 h-3.5" aria-hidden="true" /> Dealership enquiries
          </span>
        </div>

        <div className="relative px-6 pb-7 pt-2 sm:p-9 flex flex-col justify-center">
          <button
            type="button"
            onClick={() => close()}
            className="absolute right-3 top-3 sm:right-4 sm:top-4 w-10 h-10 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 flex items-center justify-center transition"
            aria-label="Close dealership popup"
          >
            <X className="w-4.5 h-4.5" />
          </button>
          <p className="eyebrow text-[#F5A900] flex items-center gap-3">
            <span className="tri-stripe" aria-hidden="true"><i /><i /><i /></span>
            Balaji EV Motors
          </p>
          <h2 id="dealer-pop-title" className="display-wide mt-3 text-[1.55rem] sm:text-[2rem] leading-[1.05] pr-8">
            Interested in Becoming an EV Dealer?
          </h2>
          <p id="dealer-pop-text" className="mt-4 text-[15px] leading-relaxed text-white/70">
            Explore dealership opportunities with Balaji EV Motors and take the next step towards electric mobility.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
            <Link ref={primary} href={DEALER_PATH} onClick={() => close('cta')} className="btn-lime justify-center whitespace-nowrap">
              Explore Dealership Opportunities <ArrowRight className="w-4 h-4" />
            </Link>
            <button type="button" onClick={() => close()} className="px-5 py-3 whitespace-nowrap rounded-full text-sm font-semibold text-white/65 hover:text-white hover:bg-white/[0.06] transition">
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
