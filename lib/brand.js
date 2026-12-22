// Who Balaji EV Motors is to Tunwal, said the same way everywhere on the site.
export const DISTRIBUTOR_LINE = 'Authorised Distributor of Tunwal E-Motors Limited';
export const DISTRIBUTOR_SHORT = 'Authorised Tunwal Distributor';
export const TUNWAL_BADGE = '/images/brand/tunwal-badge.webp';

// Showroom location (Pandesara, Surat). Admin → Settings → Google Maps link overrides it.
export const SHOWROOM_ADDRESS = 'Opposite Bhagirath Residency, Pandesara, Surat, Gujarat 394221';
export const SHOWROOM_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Balaji%20EV%20Motors%2C%20Opposite%20Bhagirath%20Residency%2C%20Pandesara%2C%20Surat';

// A link the business really set (not an empty or bare-domain placeholder such as https://maps.google.com).
export const isRealLink = (url = '') => /^https?:\/\/[^/]+\/.+/i.test(String(url || '').trim());

export const showroomMapsUrl = (settings) => (isRealLink(settings?.googleMapsLink) ? settings.googleMapsLink : SHOWROOM_MAPS_URL);
