import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { publicApi } from '@/services/publicApi';
import ContactForm from '@/components/ContactForm';
import { getWhatsAppUrl } from '@/utils/format';
import PageHero from '@/components/PageHero';
import { SHOWROOM_ADDRESS, SHOWROOM_MAPS_EMBED, showroomMapsUrl, showroomPhones } from '@/lib/brand';

export const metadata = {
  ...pageMeta({
    title: "Contact Us",
    description: "Visit Balaji EV Motors in Surat — official distributor of Tunwal E-Motors Limited for South Gujarat — for prices, test rides, service and battery support.",
    path: '/contact'
  })
};

export default async function ContactPage() {
  let settings = {};
  try {
    const res = await publicApi.getSettings();
    settings = res.data?.settings || {};
  } catch (_) {}

  const waUrl = getWhatsAppUrl(settings.whatsappNumber, settings.whatsappConfig?.defaultMessage);

  return (
    <div className="min-h-screen bg-[#F4F1E9]">
      <PageHero eyebrow="Get in touch" title="Contact Balaji EV Motors" subtitle="Visit our showroom, speak with our EV specialists, or drop us a message below." crumbs={[{ label: 'Contact' }]} />

      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-6 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-[28px] bg-[#101719] text-white p-7 space-y-6">
            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[#F5A900] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs uppercase tracking-wider text-white/50 mb-1">Address</div>
                <p className="text-sm text-white/90">{settings.address || SHOWROOM_ADDRESS}</p>
                <a href={showroomMapsUrl(settings)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 mt-2 text-[13px] font-semibold text-[#F5A900] hover:underline">
                  Get directions — visit the showroom
                </a>
              </div>
            </div>
            {showroomPhones(settings).length > 0 && (
              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#F5A900] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/50 mb-1">Phone</div>
                  <div className="flex flex-col gap-1">
                    {showroomPhones(settings).map((p) => (
                      <a key={p.tel} href={p.tel} className="text-sm hover:text-[#F5A900]">{p.display}</a>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {settings.contactEmail && (
              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#F5A900] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/50 mb-1">Email</div>
                  <a href={`mailto:${settings.contactEmail}`} className="text-sm hover:text-[#F5A900]">{settings.contactEmail}</a>
                </div>
              </div>
            )}
            {settings.workingHours && (
              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#F5A900] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/50 mb-1">Hours</div>
                  <p className="text-sm text-white/90">{settings.workingHours}</p>
                </div>
              </div>
            )}
            {waUrl ? (
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-lime w-full">
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
            ) : (
              <p className="text-sm text-white/60 border-t border-white/10 pt-5">Send us a message with the form and our team will call you back.</p>
            )}
          </div>
          <div className="rounded-[24px] overflow-hidden border border-[#101719]/15 h-64">
            <iframe
              src={settings.googleMapsEmbedUrl || SHOWROOM_MAPS_EMBED}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Balaji EV Motors showroom on Google Maps"
            />
          </div>
        </div>
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
