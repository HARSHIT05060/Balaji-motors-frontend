import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Reveal from '@/components/Reveal';

export default function CategoryGridSection({ section, categories = [] }) {
  if (!categories.length) return null;

  return (
    <section className="bg-[#F4F1E9] text-[#101719] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <Reveal>
            {section.eyebrow && <p className="eyebrow text-[#087B45] mb-3">{section.eyebrow}</p>}
            <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[#101719]">
              {section.heading || 'Vehicle Categories'}
            </h2>
          </Reveal>
          {section.subtitle && (
            <Reveal delay={80}>
              <p className="text-sm sm:text-base text-[#5C6661] max-w-md">{section.subtitle}</p>
            </Reveal>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, idx) => (
            <Reveal key={cat._id || cat.slug} delay={idx * 60}>
              <Link
                href={`/categories/${cat.slug}`}
                className="group block relative rounded-[28px] overflow-hidden bg-[#101719] aspect-[4/3] shadow-md hover:shadow-2xl transition-all duration-300"
              >
                <img
                  src={cat.image?.url || '/images/scooter-silver.jpg'}
                  alt={cat.image?.alt || cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/92 via-[#0A0F10]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white flex items-end justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-label uppercase tracking-[0.18em] text-[#F5A900] block mb-1">
                      {cat.productCount > 0 ? `${cat.productCount} Model${cat.productCount > 1 ? 's' : ''}` : 'Coming Soon'}
                    </span>
                    <h3 className="font-serif-display text-2xl sm:text-3xl font-medium">{cat.name}</h3>
                    {cat.description && (
                      <p className="text-xs text-white/75 line-clamp-2 mt-1.5 max-w-xs">{cat.description}</p>
                    )}
                  </div>
                  <div className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-md border border-white/25 group-hover:bg-[#F5A900] group-hover:text-[#101719] group-hover:border-[#F5A900] flex items-center justify-center shrink-0 transition">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
