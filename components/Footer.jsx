'use client';
import Link from 'next/link';
import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone, Youtube, Clock } from 'lucide-react';
import { getWhatsAppUrl } from '@/utils/format';
import BrandLogo from './BrandLogo';
import { useSite } from '@/context/SiteContext';
import { instagramUrl, showroomPhones } from '@/lib/brand';

export default function Footer() {
  const { settings = {}, menus = [], categories = [] } = useSite();

  const quickMenu = menus.find((m) => m.location === 'footer_quick')?.items?.filter((i) => i.isEnabled !== false) || [
    { label: 'All Vehicles', url: '/electric-vehicles' },
    { label: 'Compare Models', url: '/compare' },
    { label: 'About Us', url: '/about' },
    { label: 'Gallery', url: '/gallery' },
    { label: 'Blog', url: '/blog' },
    { label: 'FAQs', url: '/faqs' },
    { label: 'Become a Dealer', url: '/become-a-dealer' }
  ];

  const legalMenu = menus.find((m) => m.location === 'footer_legal')?.items?.filter((i) => i.isEnabled !== false) || [
    { label: 'Privacy Policy', url: '/privacy-policy' },
    { label: 'Terms & Conditions', url: '/terms-and-conditions' },
    { label: 'Warranty Policy', url: '/warranty-policy' }
  ];

  const social = { ...settings?.social, instagram: instagramUrl(settings) };

  return (
    <footer className="bg-[#0A0F10] text-white relative overflow-hidden border-t border-white/[0.06]">
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[360px] rounded-full bg-[#087B45]/15 blur-[120px] pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-20 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo logoUrl={settings?.logo?.url} businessName={settings?.businessName} variant="light" />
            <p className="text-sm leading-relaxed text-[#A4ACA7] max-w-sm">
              {settings?.footer?.aboutText ||
                'Balaji EV Motors is your electric mobility dealership offering modern vehicles, battery guidance, genuine accessories, and dependable service support.'}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {social.instagram && (
                <a href={social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full border border-white/15 bg-white/5 hover:bg-[#F5A900] hover:text-[#101719] flex items-center justify-center transition">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {social.facebook && (
                <a href={social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full border border-white/15 bg-white/5 hover:bg-[#F5A900] hover:text-[#101719] flex items-center justify-center transition">
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {social.youtube && (
                <a href={social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="w-10 h-10 rounded-full border border-white/15 bg-white/5 hover:bg-[#F5A900] hover:text-[#101719] flex items-center justify-center transition">
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              {social.linkedin && (
                <a href={social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-10 h-10 rounded-full border border-white/15 bg-white/5 hover:bg-[#F5A900] hover:text-[#101719] flex items-center justify-center transition">
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#F5A900] mb-5">Quick Links</h4>
            <ul className="space-y-3 text-sm text-white/75">
              {quickMenu.map((item, idx) => (
                <li key={idx}>
                  <Link href={item.url} className="hover:text-white transition inline-flex items-center gap-1 group">
                    {item.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h4 className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#F5A900] mb-5">Categories</h4>
            <ul className="space-y-3 text-sm text-white/75">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat._id || cat.slug}>
                  <Link href={`/categories/${cat.slug}`} className="hover:text-white transition">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#F5A900] mb-5">Showroom</h4>
            <ul className="space-y-3.5 text-sm text-white/75">
              {settings?.address && (
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#F5A900] shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </li>
              )}
              {showroomPhones(settings).length > 0 && (
                <li className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#F5A900] shrink-0 mt-0.5" />
                  <span className="flex flex-col gap-1">
                    {showroomPhones(settings).map((p) => <a key={p.tel} href={p.tel} className="hover:text-white">{p.display}</a>)}
                  </span>
                </li>
              )}
              {settings?.whatsappNumber && (
                <li className="flex items-center gap-3">
                  <MessageCircle className="w-4 h-4 text-[#F5A900] shrink-0" />
                  <a href={getWhatsAppUrl(settings.whatsappNumber, settings?.whatsappConfig?.defaultMessage)} target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp us</a>
                </li>
              )}
              {settings?.contactEmail && (
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#F5A900] shrink-0" />
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-white">{settings.contactEmail}</a>
                </li>
              )}
              {settings?.workingHours && (
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#F5A900] shrink-0 mt-0.5" />
                  <span>{settings.workingHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A4ACA7]">
          <p>{settings?.footer?.copyrightText || '© 2026 Balaji EV Motors. All rights reserved.'}</p>
          <div className="flex flex-wrap items-center gap-5">
            {legalMenu.map((item, idx) => (
              <Link key={idx} href={item.url} className="hover:text-white transition">
                {item.label}
              </Link>
            ))}
            <Link href="/admin/login" className="text-white/40 hover:text-[#F5A900] transition">
              Admin CMS
            </Link>
          </div>
        </div>

        {/* Subtle oversized editorial footer wordmark */}
        <div className="mt-12 flex items-center justify-between gap-4">
          <span className="tri-stripe"><i /><i /><i /></span>
          <a href="#top" className="font-label text-[11px] uppercase tracking-[0.22em] text-white/50 hover:text-[#F5A900] transition">Back to top ↑</a>
        </div>
        <div className="mt-6 overflow-hidden select-none pointer-events-none" aria-hidden="true">
          <div className="display-x text-[14.5vw] lg:text-[190px] leading-[0.8] text-center whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.12)]">
            BALAJI EV
          </div>
        </div>
      </div>
    </footer>
  );
}
