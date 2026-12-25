'use client';
import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Reveal from '@/components/Reveal';
import Picture from '@/components/Picture';

export default function FaqSection({ section, faqs = [] }) {
  const [openIdx, setOpenIdx] = useState(0);
  if (!faqs.length) return null;

  return (
    <section className="bg-[#F4F1E9] text-[#101719] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <Reveal className="lg:col-span-5 space-y-6">
            {section.eyebrow && <p className="eyebrow text-[#087B45]">{section.eyebrow}</p>}
            <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[#101719] leading-tight">
              {section.heading || 'Everything you need to know.'}
            </h2>
            {section.subtitle && <p className="text-sm sm:text-base text-[#5C6661] leading-relaxed">{section.subtitle}</p>}
            <div className="rounded-[28px] overflow-hidden border border-[#101719]/10 aspect-[4/3] bg-[#EAE4D6] shadow-md">
              <Picture sizes="(min-width: 1024px) 40vw, 100vw"
                src={section.image?.url || '/assets/lifestyle/tunwal-rider-rain.webp'}
                alt={section.image?.alt || 'Rider on a Tunwal electric scooter'}
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-7 space-y-3">
            {faqs.slice(0, 8).map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={faq._id || idx}
                  className={`rounded-2xl border transition-all ${
                    isOpen
                      ? 'bg-white border-[#087B45]/30 shadow-sm'
                      : 'bg-white/60 border-[#101719]/10 hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left px-6 py-5"
                  >
                    <span className="font-label font-semibold text-sm sm:text-base text-[#101719]">{faq.question}</span>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${isOpen ? 'bg-[#101719] text-[#F5A900]' : 'bg-[#EAE4D6] text-[#101719]'}`}>
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm leading-relaxed text-[#5C6661]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
