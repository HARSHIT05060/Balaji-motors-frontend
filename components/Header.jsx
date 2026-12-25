'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ChevronDown, Handshake, Mail, MessageCircle, Phone, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import TunwalMark from './TunwalMark';
import AnnouncementBar from './AnnouncementBar';
import { DISTRIBUTOR_LINE, showroomPhones } from '@/lib/brand';
import { useSite } from '@/context/SiteContext';
import { gsap, useGSAP } from '@/lib/gsap';
import { getWhatsAppUrl } from '@/utils/format';
import { DEALER_PATH } from '@/lib/dealer';

const FALLBACK_NAV = [
  { label: 'Home', url: '/', isEnabled: true, children: [] },
  {
    label: 'Electric Vehicles',
    url: '/electric-vehicles',
    isEnabled: true,
    children: [
      { label: 'All Vehicles', url: '/electric-vehicles', isEnabled: true },
      { label: 'Compare Models', url: '/compare', isEnabled: true },
      { label: 'Technology', url: '/technology', isEnabled: true }
    ]
  },
  { label: 'Parts & Accessories', url: '/batteries-accessories', isEnabled: true, children: [] },
  { label: 'Services', url: '/service-support', isEnabled: true, children: [] },
  { label: 'About Us', url: '/about', isEnabled: true, children: [] },
  { label: 'Gallery', url: '/gallery', isEnabled: true, children: [] },
  { label: 'Contact', url: '/contact', isEnabled: true, children: [] }
];

export default function Header() {
  const { settings = {}, menus = [] } = useSite();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const navRef = useRef(null);
  const pillRef = useRef(null);
  const drawerRef = useRef(null);

  const headerMenu = menus.find((m) => m.location === 'header');
  const navItems = (headerMenu?.items?.length ? headerMenu.items : FALLBACK_NAV)
    .filter((i) => i.isEnabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const isActive = (url) => (url === '/' ? pathname === '/' : pathname.startsWith(url));

  // Solid background after the fold edge; hide while scrolling down, reveal on scroll up.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 260);
        lastY = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // lets sticky bars elsewhere (e.g. gallery filters) sit under the header only while it shows
  useEffect(() => {
    document.documentElement.toggleAttribute('data-header-hidden', hidden && !drawerOpen);
  }, [hidden, drawerOpen]);

  useEffect(() => {
    return () => document.documentElement.removeAttribute('data-header-hidden');
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    if (!drawerOpen) return () => { document.body.style.overflow = ''; };
    const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  // Sliding indicator that follows hover and rests on the active item.
  const movePill = (target) => {
    const pill = pillRef.current;
    const nav = navRef.current;
    if (!pill || !nav) return;
    if (!target) {
      gsap.to(pill, { autoAlpha: 0, duration: 0.25 });
      return;
    }
    const n = nav.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    gsap.to(pill, { x: r.left - n.left, width: r.width, autoAlpha: 1, duration: 0.45, ease: 'power3.out' });
  };
  const restPill = () => movePill(navRef.current?.querySelector('[data-active="true"]'));

  useEffect(() => {
    const id = requestAnimationFrame(restPill);
    window.addEventListener('resize', restPill);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', restPill);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, navItems.length]);

  // Mobile menu entrance
  useGSAP(
    () => {
      if (!drawerOpen || !drawerRef.current) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(drawerRef);
        gsap.timeline()
          .from(drawerRef.current, { clipPath: 'circle(0% at 92% 4%)', duration: 0.8, ease: 'expo.inOut' })
          .from(q('.m-cta'), { y: 16, autoAlpha: 0, duration: 0.5, ease: 'power3.out' }, '-=0.4')
          .from(q('.m-link'), { yPercent: 110, duration: 0.8, stagger: 0.05, ease: 'expo.out' }, '-=0.35')
          .from(q('.m-foot'), { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, '-=0.6');
      });
      return () => mm.revert();
    },
    { dependencies: [drawerOpen] }
  );

  const ctaText = settings?.header?.ctaText || 'Book a Test Ride';
  const ctaUrl = settings?.header?.ctaUrl || '/book-test-ride';
  const waUrl = getWhatsAppUrl(settings?.whatsappNumber, settings?.whatsappConfig?.defaultMessage);

  return (
    <>
      <header
        data-site-header
        className={`fixed top-0 inset-x-0 z-50 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
          hidden && !drawerOpen ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        {/* announcement bar: shown at the top of the page, folds away once you scroll */}
        <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${scrolled ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}>
          <div className="overflow-hidden min-h-0" inert={scrolled}>
            <AnnouncementBar settings={settings} />
          </div>
        </div>
        <div
          className={`transition-[background-color,padding,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
            scrolled
              ? 'bg-[#0A0F10]/85 backdrop-blur-xl border-b border-white/[0.07] py-3 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.7)]'
              : 'bg-gradient-to-b from-[#0A0F10]/70 to-transparent py-4'
          }`}
        >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 xl:gap-3 2xl:gap-4 shrink-0">
            <BrandLogo logoUrl={settings?.logo?.url} businessName={settings?.businessName || 'Balaji EV Motors'} variant="light" />
            <span aria-hidden="true" className="h-8 w-px bg-white/15 shrink-0" />
            <TunwalMark labelClass="hidden" />
          </div>

          {/* Desktop navigation */}
          <nav
            ref={navRef}
            className="hidden xl:flex items-center relative"
            aria-label="Main navigation"
            onMouseLeave={restPill}
          >
            <span ref={pillRef} aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 h-9 rounded-full bg-white/[0.08] border border-white/10 opacity-0 pointer-events-none" style={{ width: 0 }} />
            {navItems.map((item, idx) => {
              const children = (item.children || []).filter((c) => c.isEnabled !== false);
              const hasChildren = children.length > 0;
              const active = isActive(item.url);
              const cls = `relative z-10 inline-flex items-center gap-1 px-2.5 2xl:px-3.5 py-2 rounded-full text-[13px] font-semibold font-label whitespace-nowrap transition-colors ${
                active ? 'text-[#F5A900]' : 'text-white/80 hover:text-white'
              }`;

              return (
                <div
                  key={`${item.label}-${idx}`}
                  className="relative"
                  onMouseEnter={(e) => {
                    movePill(e.currentTarget.firstElementChild);
                    if (hasChildren) setOpenDropdown(idx);
                  }}
                  onMouseLeave={() => hasChildren && setOpenDropdown(null)}
                >
                  {item.isExternal ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className={cls}>
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      href={item.url}
                      className={cls}
                      data-active={active}
                      aria-current={active ? 'page' : undefined}
                      aria-haspopup={hasChildren || undefined}
                      aria-expanded={hasChildren ? openDropdown === idx : undefined}
                      onFocus={(e) => movePill(e.currentTarget)}
                    >
                      {item.label}
                      {hasChildren && <ChevronDown className={`w-3.5 h-3.5 opacity-70 transition-transform ${openDropdown === idx ? 'rotate-180' : ''}`} />}
                    </Link>
                  )}

                  {hasChildren && (
                    <div
                      className={`absolute left-0 top-full pt-3 w-64 z-50 transition-all duration-300 ${
                        openDropdown === idx ? 'opacity-100 translate-y-0 visible' : 'opacity-0 -translate-y-2 invisible'
                      }`}
                    >
                      <div className="rounded-2xl bg-[#0D1315]/95 border border-white/10 backdrop-blur-xl shadow-2xl p-2">
                        {children.map((child, cIdx) =>
                          child.isExternal ? (
                            <a key={cIdx} href={child.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-white/80 hover:text-white hover:bg-white/5 transition">
                              {child.label}
                            </a>
                          ) : (
                            <Link key={cIdx} href={child.url} className="group/i flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-white/80 hover:text-white hover:bg-white/5 transition">
                              {child.label}
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#F5A900] opacity-0 -translate-x-1 group-hover/i:opacity-100 group-hover/i:translate-x-0 transition" />
                            </Link>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href={DEALER_PATH}
              className="btn-dealer hidden lg:inline-flex"
              aria-current={pathname === DEALER_PATH ? 'page' : undefined}
            >
              <Handshake className="w-4 h-4" aria-hidden="true" />
              Become a Dealer
            </Link>
            <Link href={ctaUrl} data-magnetic="0.3" className="btn-lime hidden md:inline-flex whitespace-nowrap !py-2.5 !px-5 !text-[13px]">
              {ctaText}
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <button
              onClick={() => setDrawerOpen(true)}
              className="xl:hidden group inline-flex items-center justify-center gap-[5px] flex-col w-11 h-11 rounded-full bg-white/10 border border-white/15 hover:bg-white/15 transition"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
            >
              <span className="block h-[1.5px] w-5 bg-white rounded-full" />
              <span className="block h-[1.5px] w-3.5 bg-[#F5A900] rounded-full self-center translate-x-[3px] group-hover:w-5 group-hover:translate-x-0 transition-all" />
            </button>
          </div>
        </div>
        </div>
      </header>

      {/* Full-screen mobile / tablet navigation */}
      {drawerOpen && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          data-lenis-prevent
          className="fixed inset-0 z-[100] bg-[#0A0F10] text-white flex flex-col xl:hidden overflow-hidden"
        >
          <div aria-hidden="true" className="absolute -right-32 -top-32 w-[520px] h-[520px] rounded-full bg-[#F5A900]/10 blur-[120px] pointer-events-none" />
          <div aria-hidden="true" className="absolute -left-40 bottom-0 w-[460px] h-[460px] rounded-full bg-[#087B45]/15 blur-[120px] pointer-events-none" />

          <div className="relative flex items-center justify-between px-5 sm:px-8 py-5">
            <div>
              <BrandLogo logoUrl={settings?.logo?.url} businessName={settings?.businessName} variant="light" />
              <p className="mt-1.5 font-label text-[10px] uppercase tracking-[0.2em] text-white/45">{settings?.tagline || DISTRIBUTOR_LINE}</p>
            </div>
            <button
              onClick={() => setDrawerOpen(false)}
              className="w-11 h-11 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:rotate-90 transition-transform duration-500"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="relative flex-1 overflow-y-auto px-5 sm:px-8 py-6 flex flex-col" aria-label="Mobile navigation">
            <Link
              href={DEALER_PATH}
              className="m-cta mb-4 flex items-center gap-4 rounded-2xl border border-[#F5A900]/45 bg-[#F5A900]/[0.08] px-4 py-3.5 active:scale-[0.99] transition-transform"
              aria-current={pathname === DEALER_PATH ? 'page' : undefined}
            >
              <span className="w-11 h-11 rounded-full bg-[#F5A900] text-[#101719] flex items-center justify-center shrink-0">
                <Handshake className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-label font-bold text-base text-white">Become a Dealer</span>
                <span className="block text-xs text-white/55">Explore EV dealership opportunities</span>
              </span>
              <ArrowUpRight className="w-5 h-5 text-[#F5A900] shrink-0" aria-hidden="true" />
            </Link>
            {navItems.map((item, idx) => {
              const children = (item.children || []).filter((c) => c.isEnabled !== false);
              const hasChildren = children.length > 0;
              const isOpen = mobileExpanded === idx;
              const active = isActive(item.url);
              return (
                <div key={idx} className="border-b border-white/[0.08]">
                  <div className="flex items-center justify-between overflow-hidden">
                    <Link
                      href={item.url}
                      className={`m-link flex items-baseline gap-3 display-wide text-[1.6rem] leading-tight sm:text-5xl py-2.5 transition-colors ${active ? 'text-[#F5A900]' : 'text-white hover:text-[#F5A900]'}`}
                    >
                      <span className="font-label text-[11px] tracking-[0.2em] text-white/35 shrink-0">0{idx + 1}</span>
                      {item.label}
                    </Link>
                    {hasChildren && (
                      <button
                        onClick={() => setMobileExpanded(isOpen ? null : idx)}
                        className="p-3 text-white/70 hover:text-white"
                        aria-label={`Toggle ${item.label} submenu`}
                        aria-expanded={isOpen}
                      >
                        <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                  </div>
                  {hasChildren && isOpen && (
                    <div className="pl-9 pb-4 flex flex-col gap-2">
                      {children.map((c, ci) => (
                        <Link key={ci} href={c.url} className="text-base text-white/70 hover:text-[#F5A900] py-1">
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="relative px-5 sm:px-8 py-5 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <Link href={ctaUrl} className="m-foot btn-lime w-full col-span-2 sm:col-span-1">
              {ctaText} <ArrowUpRight className="w-4 h-4" />
            </Link>
            {showroomPhones(settings).map((p) => (
              <a key={p.tel} href={p.tel} className="m-foot btn-outline-light w-full !text-[13px]">
                <Phone className="w-4 h-4" /> {p.display}
              </a>
            ))}
            {waUrl && (
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="m-foot btn-outline-light w-full">
                <MessageCircle className="w-4 h-4 text-[#F5A900]" /> WhatsApp
              </a>
            )}
            {settings?.contactEmail && (
              <a href={`mailto:${settings.contactEmail}`} className="m-foot col-span-2 sm:col-span-3 inline-flex items-center justify-center gap-2 text-xs text-white/50 hover:text-white pt-1">
                <Mail className="w-3.5 h-3.5" /> {settings.contactEmail}
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
