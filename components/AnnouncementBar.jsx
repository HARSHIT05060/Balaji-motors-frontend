'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Handshake, MapPin, Phone } from 'lucide-react';
import { DISTRIBUTOR_LINE, TUNWAL_BADGE, showroomMapsUrl } from '@/lib/brand';
import { businessFacts } from '@/lib/seo';
import { DEALER_PATH } from '@/lib/dealer';

const ROTATE_MS = 4200;

/**
 * Thin bar above the navigation: who we are to Tunwal, where the showroom is, and the
 * phone number once a real one is set in Admin. Desktop shows all of it; phones rotate
 * one message at a time. It folds away inside the header once the page is scrolled.
 */
export default function AnnouncementBar({ settings = {} }) {
  const { phone } = businessFacts(settings);
  const maps = showroomMapsUrl(settings);
  const area = settings.city && !/update/i.test(settings.city) ? `Pandesara, ${settings.city}` : 'Pandesara, Surat';

  const messages = [
    { key: 'tunwal', node: <><img src={TUNWAL_BADGE} alt="" className="h-[18px] w-auto" /> <span className="truncate">{DISTRIBUTOR_LINE}</span></> },
    { key: 'visit', href: maps, external: true, node: <><MapPin className="w-3.5 h-3.5 text-[#F5A900] shrink-0" aria-hidden="true" /> <span className="truncate">Visit our showroom · {area}</span></> },
    phone && { key: 'call', href: `tel:${phone.replace(/[^\d+]/g, '')}`, node: <><Phone className="w-3.5 h-3.5 text-[#F5A900] shrink-0" aria-hidden="true" /> <span>Call {phone}</span></> },
    { key: 'dealer', href: DEALER_PATH, node: <><Handshake className="w-3.5 h-3.5 text-[#F5A900] shrink-0" aria-hidden="true" /> <span className="truncate">Dealership enquiries open</span></> }
  ].filter(Boolean);

  // phones: one message at a time
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % messages.length), ROTATE_MS);
    return () => clearInterval(t);
  }, [messages.length]);

  const item = (m, cls = '') => {
    const inner = <span className={`inline-flex items-center gap-2 min-w-0 ${cls}`}>{m.node}</span>;
    if (!m.href) return inner;
    if (m.external) return <a href={m.href} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors min-w-0">{inner}</a>;
    return <Link href={m.href} className="hover:text-white transition-colors min-w-0">{inner}</Link>;
  };

  const [lead, ...rest] = messages;
  return (
    <div className="announce-bar relative h-[var(--bev-bar)] bg-[#05080A] text-white/75 text-[12px] font-label font-semibold tracking-[0.02em] border-b border-white/[0.06]">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#D71920] via-[#F5A900] to-[#087B45]" />
      {/* desktop / tablet: everything in one line */}
      <div className="hidden md:flex h-full max-w-[1400px] mx-auto px-5 sm:px-8 items-center justify-between gap-6">
        {item(lead, 'text-white')}
        <div className="flex items-center gap-5 lg:gap-7 min-w-0">
          {rest.map((m) => (
            <span key={m.key} className="flex items-center">
              {item(m)}
            </span>
          ))}
          <a href={maps} target="_blank" rel="noopener noreferrer" className="hidden lg:inline-flex items-center gap-1 text-[#F5A900] hover:text-white transition-colors">
            Get directions <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
      {/* phones: rotating, one at a time */}
      <div className="md:hidden relative h-full px-5 overflow-hidden" aria-live="off">
        {messages.map((m, n) => (
          <div
            key={m.key}
            aria-hidden={n !== i}
            className={`absolute inset-0 px-5 flex items-center justify-center transition-all duration-500 ${n === i ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}`}
          >
            {item(m, n === 0 ? 'text-white' : '')}
          </div>
        ))}
      </div>
    </div>
  );
}
