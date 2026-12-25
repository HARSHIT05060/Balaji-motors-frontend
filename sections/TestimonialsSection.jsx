import { Star, Quote } from 'lucide-react';
import Reveal from '@/components/Reveal';
import Picture from '@/components/Picture';

export default function TestimonialsSection({ section, testimonials = [] }) {
  if (!testimonials.length) return null;

  return (
    <section className="bg-[#F4F1E9] text-[#101719] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            {section.eyebrow && <p className="eyebrow text-[#087B45] mb-3">{section.eyebrow}</p>}
            <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[#101719]">
              {section.heading || 'Customer Testimonials'}
            </h2>
          </div>
          {section.subtitle && <p className="text-sm text-[#5C6661] max-w-md">{section.subtitle}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.slice(0, 6).map((t, idx) => (
            <Reveal key={t._id || idx} delay={idx * 70}>
              <div className="rounded-[26px] bg-white border border-[#101719]/10 p-7 h-full flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-0.5 text-[#F5A900]">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    {t.isDemoData ? (
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EAE4D6] text-[#49544F]">
                        Demo Placeholder
                      </span>
                    ) : (
                      <Quote className="w-5 h-5 text-[#087B45]/20" />
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-[#2C3531] mb-6">“{t.review}”</p>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-[#101719]/10">
                  {t.photo?.url ? (
                    <Picture sizes="44px" src={t.photo.url} alt={t.customerName} className="w-11 h-11 rounded-full object-cover" />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#101719] text-[#F5A900] font-label font-bold flex items-center justify-center">
                      {(t.customerName || 'C').charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="font-semibold text-sm text-[#101719]">{t.customerName}</div>
                    <div className="text-xs text-[#5C6661]">
                      {[t.vehicleModel, t.location].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
