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

// A link the business really set (not an empty or bare-domain placeholder such as https://maps.google.com).
export const isRealLink = (url = '') => /^https?:\/\/[^/]+\/.+/i.test(String(url || '').trim());

export const showroomMapsUrl = (settings) => (isRealLink(settings?.googleMapsLink) ? settings.googleMapsLink : SHOWROOM_MAPS_URL);
