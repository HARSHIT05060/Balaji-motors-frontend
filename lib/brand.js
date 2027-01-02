// Who Balaji EV Motors is to Tunwal, said the same way everywhere on the site
// (client, 24 Dec 2026: "Official distributor of Tunwal e motors of south Gujarat area only").
export const DISTRIBUTOR_LINE = 'Official Distributor of Tunwal E-Motors Limited for South Gujarat';
export const DISTRIBUTOR_SHORT = 'Official Tunwal Distributor · South Gujarat';
export const DISTRIBUTOR_REGION = 'South Gujarat';
export const TUNWAL_BADGE = '/images/brand/tunwal-badge.webp';

// Showroom: the client's Google Maps listing, "Gopal Enterprise" (address confirmed 2 Jan 2027). Admin → Settings → address and
// Google Maps link override these.
export const SHOWROOM_ADDRESS = 'B/440, GIDC Pandesara Rd, Gujarat Housing Board, Laxmi Nagar, Pandesara, Udhana, Surat, Gujarat 394221';
export const SHOWROOM_AREA = 'Pandesara, Surat';
export const SHOWROOM_COORDS = { lat: 21.1473114, lng: 72.8339723 };
export const SHOWROOM_MAPS_URL =
  'https://www.google.com/maps/place/Gopal+Enterprise/@21.1473179,72.8340073,17z/data=!3m1!4b1!4m6!3m5!1s0x3be0519f3b08e0b1:0xd106751adefd1c0d!8m2!3d21.1473114!4d72.8339723!16s%2Fg%2F11qrcdln6f?hl=en';
export const SHOWROOM_MAPS_EMBED = 'https://maps.google.com/maps?cid=15061854762057931789&z=17&hl=en&output=embed';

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
