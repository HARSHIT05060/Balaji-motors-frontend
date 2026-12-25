import Link from 'next/link';
import { ArrowUpRight, Battery, Gauge, Leaf, ShieldCheck, Wrench, Zap } from 'lucide-react';
import Reveal from '@/components/Reveal';
import Picture from '@/components/Picture';

const ICONS = { battery: Battery, zap: Zap, gauge: Gauge, wrench: Wrench, leaf: Leaf, shield: ShieldCheck };

export default function TechnologyFeaturesSection({ section, features = [] }) {
  const items = features.filter((f) => f.group === 'technology' && f.isActive !== false);
  if (!items.length) return null;

  return (
    <section className="bg-[#101719] text-white py-20 lg:py-28 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <Reveal className="lg:col-span-7">
            {section.eyebrow && <p className="eyebrow text-[#F5A900] mb-3">{section.eyebrow}</p>}
            <h2 className="font-serif-display text-4xl sm:text-5xl font-medium leading-tight">
              {section.heading || 'Intelligence in every layer.'}
            </h2>
          </Reveal>
          <Reveal delay={90} className="lg:col-span-5 lg:text-right flex flex-col lg:items-end gap-4">
            {section.subtitle && <p className="text-sm sm:text-base text-white/70 max-w-md">{section.subtitle}</p>}
            {section.ctaText && (
              <Link href={section.ctaUrl || '/technology'} className="btn-outline-light !py-2.5 !px-5">
                {section.ctaText} <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </Reveal>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item, idx) => {
            const Icon = ICONS[item.icon] || Zap;
            return (
              <Reveal key={item._id || idx} delay={idx * 70}>
                <div className="glass-dark rounded-[26px] p-6 h-full flex flex-col justify-between hover:border-[#F5A900]/45 transition group">
                  <div>
                    {item.image?.url ? (
                      <div className="rounded-2xl overflow-hidden aspect-[16/10] mb-5 bg-[#0A0F10]">
                        <Picture
                          src={item.image.url}
                          alt={item.image.alt || item.heading}
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 92vw"
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-[#F5A900]/15 text-[#F5A900] flex items-center justify-center mb-6">
                        <Icon className="w-6 h-6" />
                      </div>
                    )}
                    <h3 className="font-serif-display text-2xl font-medium mb-2.5">{item.heading}</h3>
                    <p className="text-sm text-white/70 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
