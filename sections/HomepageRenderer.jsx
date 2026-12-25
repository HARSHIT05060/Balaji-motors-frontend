'use client';
import { useState } from 'react';
import EnquiryModal from '@/components/EnquiryModal';
import HeroSection from './home/HeroSection';
import StatsSection from './home/StatsSection';
import RangeSection from './home/RangeSection';
import FeaturedSection from './home/FeaturedSection';
import MediaSection from './home/MediaSection';
import WhyElectricSection from './home/WhyElectricSection';
import WhyBalajiSection from './home/WhyBalajiSection';
import ShowroomSection from './home/ShowroomSection';
import StoriesSection from './home/StoriesSection';
import BookRideSection from './home/BookRideSection';
import ContactSection from './home/ContactSection';
import { isEnabled, sectionFor } from './home/homeUtils';

/**
 * Homepage composition (2026 redesign). The order is fixed by the design's
 * dark/light rhythm; copy, imagery and data still come from the CMS:
 *  - headings/eyebrows/subtitles from the matching Homepage Section record
 *  - a CMS section type switched off in /admin hides its homepage section
 *  - products, categories, features, gallery, testimonials, settings as before
 */
export default function HomepageRenderer({ data }) {
  const {
    sections = [],
    heroBanners = [],
    categories = [],
    featuredProducts = [],
    showcaseProducts = [],
    features = [],
    testimonials = [],
    gallery = [],
    settings = {}
  } = data || {};

  const [enquire, setEnquire] = useState({ open: false, product: null, variant: null });
  const onEnquire = (product, variant) => setEnquire({ open: true, product, variant });

  const vehicles = showcaseProducts.length ? showcaseProducts : featuredProducts;
  const featured = featuredProducts.filter((p) => !p.productType || p.productType === 'vehicle');
  const on = (...t) => isEnabled(sections, ...t);

  return (
    <>
      <HeroSection banner={heroBanners[0]} products={featured.length ? featured : vehicles} />
      <StatsSection settings={settings} vehicles={vehicles} categories={categories} />
      {on('category_grid') && <RangeSection section={sectionFor(sections, 'category_grid')} categories={categories} vehicles={vehicles} />}

      {on('featured_products', 'product_grid', 'product_carousel', 'product_showcase') && (featured.length > 0 || vehicles.length > 0) && (
        // two-tone backdrop so the rounded sheet meets cream above and dark below
        <div className="relative z-10 -mt-12 bg-[linear-gradient(#F4F1E9_50%,#0A0F10_50%)]">
          <FeaturedSection section={sectionFor(sections, 'featured_products', 'product_showcase')} products={featured.length ? featured : vehicles} onEnquire={onEnquire} />
        </div>
      )}

      {/* Photos & videos replaced the Technology & innovation rail (client, 24 Dec 2026) */}
      {/* takes the old section's slot, so it shows before the video_section record exists */}
      {on('video_section', 'feature_cards', 'smart_ecosystem') && <MediaSection section={sectionFor(sections, 'video_section')} />}
      <WhyElectricSection />
      {on('why_choose_us') && <WhyBalajiSection section={sectionFor(sections, 'why_choose_us')} features={features} />}
      {on('showroom_experience', 'gallery') && <ShowroomSection section={sectionFor(sections, 'showroom_experience')} gallery={gallery} settings={settings} vehicles={vehicles} />}
      {on('testimonials') && testimonials.length > 0 && <StoriesSection section={sectionFor(sections, 'testimonials')} testimonials={testimonials} />}
      <BookRideSection products={vehicles} settings={settings} />
      {on('contact_cta') && <ContactSection section={sectionFor(sections, 'contact_cta')} settings={settings} />}

      <EnquiryModal
        open={enquire.open}
        product={enquire.product}
        variant={enquire.variant}
        source="website_enquiry"
        onClose={() => setEnquire({ open: false, product: null, variant: null })}
      />
    </>
  );
}
