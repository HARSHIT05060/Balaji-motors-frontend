import { publicApi } from '@/services/publicApi';
import { SITE_URL, businessFacts } from '@/lib/seo';
import { priceFrom } from '@/utils/product';

// https://llmstxt.org — a short, factual Markdown summary of the site for AI assistants
// and generative search. Built from the same data as the pages; cached like them.
export const revalidate = 300;

const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export async function GET() {
  let products = [], categories = [], settings = {};
  try {
    const [p, c, s] = await Promise.all([
      publicApi.getProducts({ productType: 'vehicle', limit: 60 }),
      publicApi.getCategories(),
      publicApi.getSettings()
    ]);
    products = p.data || [];
    categories = c.data || [];
    settings = s.data?.settings || {};
  } catch (_) {}
  const b = businessFacts(settings);

  const model = (p) => {
    const ks = p.keySpecs || {};
    const builds = (p.configurations || []).filter((c) => c.exShowroomPrice);
    const facts = [
      priceFrom(p) && `${builds.length > 1 ? 'from ' : ''}${inr(priceFrom(p))} ex-showroom`,
      (ks.rangeLabel || ks.rangeKm) && `${ks.rangeLabel || ks.rangeKm + ' km'} claimed range`,
      ks.maxSpeed && `${ks.maxSpeed} km/h top speed`,
      ks.batteryType && `${ks.batteryType} battery`,
      ks.chargingTime && `${ks.chargingTime} charge`
    ].filter(Boolean).join('; ');
    const buildLines = builds.length > 1 ? builds.map((c) => `  - ${c.name}: ${inr(c.exShowroomPrice)}${c.rangeKm ? `, ${c.rangeKm} km` : ''}`).join('\n') + '\n' : '';
    return `- [Tunwal ${p.name}](${SITE_URL}/electric-vehicles/${p.slug}): ${p.category?.name ? p.category.name.replace(/s$/, '').toLowerCase() + '. ' : ''}${facts}.\n${buildLines}`;
  };

  const body = `# ${b.name}

> ${b.name} is the official distributor of Tunwal E-Motors Limited for South Gujarat, in Surat, India, selling Tunwal electric scooters and electric three-wheelers, with test rides, registration help, after-sales service, spare parts, batteries and accessories.

Key facts:
- Every current Tunwal model is a low-speed EV with a 25 km/h top speed; in India these need no driving licence or registration.
- The models sold here run on lead-acid batteries that charge from a household socket in about 7–8 hours.
${products.some((p) => priceFrom(p)) ? "- Prices below are the manufacturer's ex-showroom prices; on-road price varies — ask the showroom." : '- For prices and current offers, contact or visit the showroom.'}
- Range figures are manufacturer claims.
${b.phones.length ? `- Phone: ${b.phones.join(' / ')}\n` : ''}${b.email ? `- Email: ${b.email}\n` : ''}${b.address ? `- Showroom: ${b.address}\n` : ''}
## Models

${products.map(model).join('')}
## Categories

${categories.map((c) => `- [${c.name}](${SITE_URL}/categories/${c.slug})${c.description ? `: ${c.description}` : ''}`).join('\n')}

## Pages

- [All electric vehicles](${SITE_URL}/electric-vehicles): the full range with filters
- [Compare models](${SITE_URL}/compare): side-by-side specifications
- [Book a test ride](${SITE_URL}/book-test-ride)
- [Service & support](${SITE_URL}/service-support)
- [Spare parts, batteries & accessories](${SITE_URL}/batteries-accessories): genuine spare parts with photos
- [FAQs](${SITE_URL}/faqs): licence rules, range, charging, warranty
- [About](${SITE_URL}/about)
- [Contact](${SITE_URL}/contact)
- [Become a Dealer](${SITE_URL}/become-a-dealer): dealership enquiries for Tunwal electric scooters and three-wheelers
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
