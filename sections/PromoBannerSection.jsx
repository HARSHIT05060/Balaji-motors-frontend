import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Reveal from '@/components/Reveal';

export default function PromoBannerSection({ section, promoBanners = [] }) {
  const banner = promoBanners[0];
  const heading = banner?.heading || section?.heading || 'Experience Electric Mobility Firsthand.';
  const subtitle = banner?.subtitle || section?.subtitle || 'Book your showroom visit and test ride today.';
  const imageUrl = banner?.desktopImage?.url || section?.image?.url || '/images/lineup-trio.jpg';
  const btn1Text = banner?.buttonOneText || section?.ctaText || 'Book a Test Ride';
  const btn1Url = banner?.buttonOneUrl || section?.ctaUrl || '/book-test-ride';
  const btn2Text = banner?.buttonTwoText || 'Compare Models';
  const btn2Url = banner?.buttonTwoUrl || '/compare';

  return (
    <section className="bg-[#F4F1E9] py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="relative rounded-[36px] overflow-hidden bg-[#101719] text-white min-h-[340px] flex items-center shadow-2xl">
          <img
            src={imageUrl}
            alt={heading}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0F10]/95 via-[#101719]/78 to-[#101719]/35" />
          <div className="relative z-10 p-8 sm:p-12 lg:p-16 max-w-2xl">
            <p className="eyebrow text-[#F5A900] mb-4">{banner?.eyebrow || section?.eyebrow || 'SPECIAL CAMPAIGN'}</p>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-medium leading-tight mb-4">{heading}</h2>
            <p className="text-sm sm:text-base text-white/80 mb-8 leading-relaxed">{subtitle}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={btn1Url} className="btn-lime">
                {btn1Text} <ArrowUpRight className="w-4 h-4" />
              </Link>
              {btn2Text && (
                <Link href={btn2Url} className="btn-outline-light">
                  {btn2Text}
                </Link>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
