'use client';
import { useRef } from 'react';
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { useReveal } from '@/components/motion/useReveal';
import { getWhatsAppUrl } from '@/utils/format';

export default function ContactSection({ section = {}, settings = {} }) {
  const root = useRef(null);
  useReveal(root);
  const waUrl = getWhatsAppUrl(settings?.whatsappNumber, settings?.whatsappConfig?.defaultMessage);
  const mapsUrl = settings.googleMapsLink || (settings.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${settings.businessName || 'Balaji EV Motors'} ${settings.address}`)}` : '');
  const tel = settings.contactPhone ? `tel:${settings.contactPhone.replace(/\s+/g, '')}` : '';

  const tiles = [
    tel && { icon: Phone, label: 'Call the showroom', value: settings.contactPhone, href: tel },
    { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with an advisor', href: waUrl, external: true },
    settings.contactEmail && { icon: Mail, label: 'Email', value: settings.contactEmail, href: `mailto:${settings.contactEmail}` },
    mapsUrl && { icon: Navigation, label: 'Directions', value: 'Open in Google Maps', href: mapsUrl, external: true }
  ].filter(Boolean);

  return (
    <section ref={root} id="contact" className="relative bg-[#0A0F10] text-white pt-10 pb-24 sm:pb-32">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
        <div className="border-t border-white/[0.08] pt-16 sm:pt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-5">
            <p data-reveal="up" className="eyebrow text-[#F5A900] mb-5">{section.eyebrow || 'Visit the showroom'}</p>
            <h2 data-split className="display-x text-[clamp(1.95rem,3.8vw,3.4rem)] mb-8">{section.heading || 'Ready to move electric?'}</h2>
            <div data-reveal="up" className="space-y-5 text-sm text-white/70">
              {settings.address && (
                <p className="flex items-start gap-3"><MapPin className="w-5 h-5 text-[#D71920] shrink-0" /> <span>{settings.address}</span></p>
              )}
              {settings.workingHours && (
                <p className="flex items-start gap-3"><Clock className="w-5 h-5 text-[#F5A900] shrink-0" /> <span>{settings.workingHours}</span></p>
              )}
            </div>

            <div data-stagger className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-10">
              {tiles.map((t) => {
                const Icon = t.icon;
                return (
                  <a
                    key={t.label}
                    href={t.href}
                    {...(t.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="spotlight spotlight-border group rounded-[22px] bg-[#121A1C] border border-white/[0.07] p-5 flex items-start justify-between gap-3"
                  >
                    <span className="relative z-[1]">
                      <Icon className="w-5 h-5 text-[#F5A900] mb-4" />
                      <span className="block font-label text-[10px] uppercase tracking-[0.2em] text-white/45 mb-1">{t.label}</span>
                      <span className="block text-sm font-semibold break-all">{t.value}</span>
                    </span>
                    <ArrowUpRight className="relative z-[1] w-4 h-4 text-white/40 group-hover:text-[#F5A900] group-hover:rotate-45 transition" />
                  </a>
                );
              })}
            </div>
          </div>

          <div data-reveal="clip" className="lg:col-span-7 relative min-h-[380px] lg:min-h-[560px] rounded-[32px] overflow-hidden bg-[#121A1C] border border-white/[0.07]">
            {settings.googleMapsEmbedUrl ? (
              <iframe
                src={settings.googleMapsEmbedUrl}
                title="Balaji EV Motors location map"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 w-full h-full border-0 grayscale-[0.4] contrast-[1.05]"
              />
            ) : (
              <>
                <img src="/assets/lifestyle/tunwal-riders-country-road.webp" alt="Riders on Tunwal electric scooters" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-75" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10] via-[#0A0F10]/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                  <p className="display-wide text-2xl sm:text-3xl max-w-sm leading-tight">Find us, park, and ride one today.</p>
                  {mapsUrl && (
                    <a data-magnetic href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-lime self-start sm:self-auto">
                      Get Directions <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
