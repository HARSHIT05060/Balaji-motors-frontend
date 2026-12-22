import Link from 'next/link';
import { ArrowRight, Leaf, Recycle, ShieldCheck, Zap } from 'lucide-react';
import Reveal from '@/components/Reveal';

const RIBBON = [
  { icon: Leaf, title: 'Built for a better future.', sub: 'For your city. For tomorrow.' },
  { icon: Recycle, title: 'Sustainable Choices', sub: 'Zero tailpipe emissions' },
  { icon: ShieldCheck, title: 'Responsible Support', sub: 'Transparent EV guidance' },
  { icon: Zap, title: 'Future-Ready Mobility', sub: 'Smart everyday rides' }
];

export default function BrandStorySection({ section }) {
  return (
    <section className="bg-[#F4F1E9] text-[#101719] pt-10 lg:pt-16 pb-0 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pb-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left editorial copy — AeroFlux 1/5 bottom */}
          <Reveal className="lg:col-span-5 space-y-5">
            {section.eyebrow && (
              <p className="eyebrow text-[#087B45]/80">{section.eyebrow}</p>
            )}
            <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-[48px] font-medium leading-[1.06] text-[#101719]">
              {section.heading || 'Ride the city. Elevate every day.'}
            </h2>
            {section.subtitle && (
              <p className="text-sm sm:text-base text-[#4A5650] leading-relaxed max-w-md">
                {section.subtitle}
              </p>
            )}
            <div className="pt-2">
              <Link
                href={section.ctaUrl || '/electric-vehicles'}
                className="inline-flex items-center gap-3 text-sm font-label font-semibold text-[#101719] group"
              >
                <span className="border-b border-[#101719]/30 pb-0.5 group-hover:border-[#101719] transition">
                  {section.ctaText || 'See the lineup'}
                </span>
                <span className="w-9 h-9 rounded-full bg-[#101719] text-[#F5A900] flex items-center justify-center group-hover:translate-x-1 transition">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </div>
          </Reveal>

          {/* Right organic pill-shaped dark photo frame */}
          <Reveal delay={100} className="lg:col-span-7">
            <div className="relative rounded-[44px] sm:rounded-[64px] rounded-tr-[28px] overflow-hidden shadow-2xl shadow-[#101719]/25 border border-[#101719]/15 aspect-[16/9] bg-[#101719]">
              <img
                src={section.image?.url || '/images/lineup-trio.jpg'}
                alt={section.image?.alt || 'Electric Scooter Lineup'}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/35 via-transparent to-transparent pointer-events-none" />
            </div>
          </Reveal>
        </div>
      </div>

      {/* AeroFlux 1/5 bottom dark curved trust strip */}
      <div className="bg-[#101719] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {RIBBON.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${idx === 0 ? 'bg-[#F5A900]/20 text-[#F5A900]' : 'bg-white/8 text-white/80'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-white">{item.title}</div>
                  <div className="text-[11px] text-white/55">{item.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
