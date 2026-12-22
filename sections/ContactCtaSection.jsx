import Link from 'next/link';
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getWhatsAppUrl } from '@/utils/format';

export default function ContactCtaSection({ section, settings = {} }) {
  const waUrl = getWhatsAppUrl(settings?.whatsappNumber, settings?.whatsappConfig?.defaultMessage);

  return (
    <section className="bg-[#101719] text-white py-20 lg:py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            {section?.eyebrow && <p className="eyebrow text-[#F5A900]">{section.eyebrow}</p>}
            <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-medium leading-tight">
              {section?.heading || 'Visit Balaji EV Motors.'}
            </h2>
            <p className="text-base text-white/75 max-w-xl leading-relaxed">
              {section?.subtitle || 'Experience our electric vehicles in person, compare specs with our advisors, and book your test ride.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/book-test-ride" className="btn-lime">
                Book a Test Ride <ArrowUpRight className="w-4 h-4" />
              </Link>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-outline-light">
                <MessageCircle className="w-4 h-4 text-[#F5A900]" /> WhatsApp Us
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="glass-dark rounded-[28px] p-7 space-y-5">
              {settings?.address && (
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#F5A900] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-white/50 mb-0.5">Showroom Address</div>
                    <div className="text-sm text-white/90">{settings.address}</div>
                  </div>
                </div>
              )}
              {settings?.contactPhone && (
                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#F5A900] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-white/50 mb-0.5">Call Showroom</div>
                    <a href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`} className="text-sm text-white hover:text-[#F5A900]">{settings.contactPhone}</a>
                  </div>
                </div>
              )}
              {settings?.contactEmail && (
                <div className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#F5A900] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-white/50 mb-0.5">Email</div>
                    <a href={`mailto:${settings.contactEmail}`} className="text-sm text-white hover:text-[#F5A900]">{settings.contactEmail}</a>
                  </div>
                </div>
              )}
              {settings?.workingHours && (
                <div className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#F5A900] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-white/50 mb-0.5">Working Hours</div>
                    <div className="text-sm text-white/90">{settings.workingHours}</div>
                  </div>
                </div>
              )}
              {settings?.googleMapsEmbedUrl && (
                <div className="rounded-2xl overflow-hidden border border-white/10 h-44 mt-2">
                  <iframe
                    src={settings.googleMapsEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Balaji EV Motors Map"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
