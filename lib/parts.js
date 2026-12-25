// Genuine spare parts stocked for the Tunwal range, with the names and photos from the
// client's parts sheet (24 Dec 2026). Photos: public/assets/parts/<slug>.webp.
// Prices are not published: each part is quoted for the customer's model.

export const PART_GROUPS = [
  {
    key: 'electrical',
    title: 'Electrical & controls',
    parts: [
      { slug: 'dc-dc-converter', name: 'DC-DC Converter' },
      { slug: 'usb-charger', name: 'USB' },
      { slug: 'tachometer', name: 'Tachometer' },
      { slug: 'wiring-harness', name: 'Harness' },
      { slug: 'horn', name: 'Horn' },
      { slug: 'flasher', name: 'Flasher' },
      { slug: 'five-switch', name: 'Five Switch' }
    ]
  },
  {
    key: 'security',
    title: 'Keys & security',
    parts: [
      { slug: 'keys-and-locks', name: 'Keys and Locks' },
      { slug: 'alarm', name: 'Alarm' }
    ]
  },
  {
    key: 'brakes',
    title: 'Brakes & cables',
    parts: [
      { slug: 'brake-cut-off-switch', name: 'Brake Cut-Off Switch Left' },
      { slug: 'brake-cut-off-switch', name: 'Brake Cut-Off Switch Right' },
      { slug: 'brake-lever', name: 'Brake Bar Left' },
      { slug: 'brake-lever', name: 'Brake Bar Right' },
      { slug: 'front-brake-cable', name: 'Front Brake Cable' },
      { slug: 'rear-brake-cable', name: 'Rear Brake Cable' },
      { slug: 'seat-lock-cable', name: 'Seat Lock Cable' }
    ]
  },
  {
    key: 'body',
    title: 'Body & fittings',
    parts: [
      { slug: 'seat', name: 'Seat' },
      { slug: 'footcloth', name: 'Footcloth' },
      { slug: 'mirror', name: 'Mirror' },
      { slug: 'rear-support', name: 'Rear Support' },
      { slug: 'side-stand-spring', name: 'Side Stand Spring' },
      { slug: 'main-stand-spring', name: 'Main Stand Spring' }
    ]
  },
  {
    key: 'tyres',
    title: 'Tyres & valves',
    parts: [
      { slug: 'cycle-valve-small', name: 'Cycle Valve Small' },
      { slug: 'cycle-valve-big', name: 'Cycle Valve Big' }
    ]
  }
];

export const partImage = (slug) => `/assets/parts/${slug}.webp`;

export const PART_COUNT = PART_GROUPS.reduce((n, g) => n + g.parts.length, 0);
