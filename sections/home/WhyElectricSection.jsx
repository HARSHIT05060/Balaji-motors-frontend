'use client';
import { useRef } from 'react';
import { BatteryCharging, IndianRupee, Leaf, Sparkles, Wrench } from 'lucide-react';
import { useReveal } from '@/components/motion/useReveal';
import Picture from '@/components/Picture';

// General, non-numeric benefits of electric two-wheelers — no product claims.
const REASONS = [
  { icon: IndianRupee, title: 'Lower running costs', text: 'Charging typically costs far less than fuel for the same distance, and there is no engine oil to buy.' },
  { icon: BatteryCharging, title: 'Convenient charging', text: 'Plug in at home overnight or at work — wake up to a ready ride without a fuel-station detour.' },
  { icon: Leaf, title: 'Eco-conscious mobility', text: 'Zero tailpipe emissions and near-silent running make for cleaner, calmer streets.' },
  { icon: Wrench, title: 'Easy maintenance', text: 'Fewer moving parts means no clutch, no oil changes and simpler routine servicing.' },
  { icon: Sparkles, title: 'Modern electric mobility', text: 'Instant pick-up, smooth automatic riding and modern features designed for everyday life.' }
];

export default function WhyElectricSection() {
  const root = useRef(null);
  useReveal(root);

  return (
    <section ref={root} id="why-electric" className="relative z-10 -mt-10 rounded-t-[40px] sm:rounded-t-[64px] bg-[#F4F1E9] text-[#101719] py-24 sm:py-32">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p data-reveal="up" className="eyebrow text-[#087B45] mb-5">Why go electric?</p>
            <h2 data-split className="display-x text-[clamp(1.95rem,3.8vw,3.4rem)] mb-6">Switch once. Save every day.</h2>
            <p data-reveal="up" className="text-[14px] text-[#5E6466] leading-relaxed max-w-md mb-10">
              Electric two-wheelers have changed what a daily commute can feel like. Here is what riders notice first.
            </p>
            <div data-reveal="circle" className="relative aspect-[4/3] rounded-[28px] overflow-hidden bg-[#101719] hidden sm:block">
              <Picture sizes="(min-width: 1024px) 40vw, 100vw" src="/assets/lifestyle/tunwal-rider-home.webp" alt="Rider with a Tunwal electric scooter at home" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/60 to-transparent" />
              <span className="absolute left-5 bottom-5 font-label text-[11px] uppercase tracking-[0.22em] text-white/80">Charge at home</span>
            </div>
          </div>
        </div>

        <ol data-stagger className="lg:col-span-7 border-t border-[#101719]/12">
          {REASONS.map((r, i) => {
            const Icon = r.icon;
            return (
              <li key={r.title} className="group relative border-b border-[#101719]/12 overflow-hidden">
                <span aria-hidden="true" className="absolute inset-0 bg-[#101719] origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]" />
                <div className="relative grid grid-cols-[auto_1fr_auto] items-start gap-5 sm:gap-8 py-7 sm:py-9 px-1 sm:px-4 transition-colors duration-500 group-hover:text-white">
                  <span className="font-label text-xs tracking-[0.2em] text-[#5E6466] group-hover:text-[#F5A900] pt-2 transition-colors">0{i + 1}</span>
                  <div>
                    <h3 className="display-wide text-2xl sm:text-[30px] leading-tight mb-2">{r.title}</h3>
                    <p className="text-sm sm:text-[14px] text-[#5E6466] group-hover:text-white/65 leading-relaxed max-w-lg transition-colors">{r.text}</p>
                  </div>
                  <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-[#101719]/15 group-hover:border-[#F5A900] group-hover:bg-[#F5A900] group-hover:text-[#101719] flex items-center justify-center transition-all duration-500 group-hover:rotate-[360deg]">
                    <Icon className="w-5 h-5" />
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
