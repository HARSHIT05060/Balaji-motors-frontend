// Who Balaji EV Motors is to Tunwal, said the same way everywhere on the site
// (client, 24 Dec 2026: "Official distributor of Tunwal e motors of south Gujarat area only").
export const DISTRIBUTOR_LINE = 'Official Distributor of Tunwal E-Motors Limited for South Gujarat';
export const DISTRIBUTOR_SHORT = 'Official Tunwal Distributor · South Gujarat';
export const DISTRIBUTOR_REGION = 'South Gujarat';
export const TUNWAL_BADGE = '/images/brand/tunwal-badge.webp';

// Showroom: the client's Google Maps pin (Udhna, Surat). Admin → Settings → address and
// Google Maps link override these.
export const SHOWROOM_ADDRESS = 'Udhna, Surat, Gujarat 394221';
export const SHOWROOM_AREA = 'Udhna, Surat';
export const SHOWROOM_COORDS = { lat: 21.14731788635254, lng: 72.8340072631836 };
export const SHOWROOM_MAPS_URL =
  'https://www.google.com/maps/search/Gopal%20Enterprise/@21.14731788635254,72.8340072631836,17z?hl=en';
export const SHOWROOM_MAPS_EMBED = `https://maps.google.com/maps?q=${SHOWROOM_COORDS.lat},${SHOWROOM_COORDS.lng}&z=17&output=embed`;

// Balaji EV Motors' own Instagram (client, 30 Dec 2026). Admin → Settings → Instagram overrides it.
export const BALAJI_INSTAGRAM = 'https://www.instagram.com/balajievmotors16';
export const instagramUrl = (settings) => (isRealLink(settings?.social?.instagram) ? settings.social.instagram : BALAJI_INSTAGRAM);

// A link the business really set (not an empty or bare-domain placeholder such as https://maps.google.com).
export const isRealLink = (url = '') => /^https?:\/\/[^/]+\/.+/i.test(String(url || '').trim());

export const showroomMapsUrl = (settings) => (isRealLink(settings?.googleMapsLink) ? settings.googleMapsLink : SHOWROOM_MAPS_URL);

// Showroom phone numbers (Admin → Settings: Contact Phone and Alternate Phone), skipping
// empty and placeholder ones. Each: { display: '+91 99786 55591', tel: 'tel:+919978655591' }.
const isDummyPhone = (digits) => digits.length < 10 || /9876543210|1234567890|0123456789/.test(digits) || /(\d)\1{5,}/.test(digits);
export function showroomPhones(settings = {}) {
  return [settings?.contactPhone, settings?.alternatePhone]
    .map((v) => String(v || '').trim())
    .filter(Boolean)
    .map((display) => {
      const digits = display.replace(/\D/g, '');
      const tel = digits.length === 10 ? `+91${digits}` : `+${digits}`;
      return { display, tel: `tel:${tel}`, digits };
    })
    .filter((p, i, all) => !isDummyPhone(p.digits.replace(/^91(?=\d{10}$)/, '')) && all.findIndex((q) => q.digits === p.digits) === i);
}
