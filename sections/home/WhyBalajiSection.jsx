'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BatteryCharging, Calculator, Calendar, Compass, ShieldCheck, Users, Wrench } from 'lucide-react';
import { useReveal } from '@/components/motion/useReveal';
import Picture from '@/components/Picture';

const ICONS = { compass: Compass, users: Users, calendar: Calendar, wrench: Wrench, 'battery-charging': BatteryCharging, 'shield-check': ShieldCheck };

const FALLBACK = [
  { heading: 'Genuine Product Guidance', description: 'Honest, model-by-model advice so you choose what truly fits your ride.', icon: 'compass' },
  { heading: 'Dedicated Customer Assistance', description: 'One team from first enquiry to delivery and beyond.', icon: 'users' },
  { heading: 'Service & Support Center', description: 'Routine servicing and support from people who know your vehicle.', icon: 'wrench' },
  { heading: 'Battery Health Guidance', description: 'Charging habits and battery checks that keep range consistent.', icon: 'battery-charging' }
];

export default function WhyBalajiSection({ section = {}, features = [] }) {
  const root = useRef(null);
  useReveal(root);
  const cms = features.filter((f) => f.group === 'why_choose_us' && f.isActive !== false);
  const items = (cms.length ? cms : FALLBACK).slice(0, 6);

  return (
    <section ref={root} id="why-balaji" className="relative z-10 -mt-10 rounded-t-[40px] sm:rounded-t-[64px] bg-[#0A0F10] text-white py-24 sm:py-32 overflow-hidden">
      <div aria-hidden="true" className="absolute -right-40 top-20 w-[44vw] h-[44vw] rounded-full bg-[#D71920]/[0.08] blur-[140px] pointer-events-none" />
      <div className="relative max-w-[1400px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
          <div className="lg:col-span-7">
            <p data-reveal="up" className="eyebrow text-[#F5A900] mb-5">
              <span className="tri-stripe"><i /><i /><i /></span>
              {section.eyebrow || 'Why Balaji EV Motors'}
            </p>
            <h2 data-split className="display-x text-[clamp(1.95rem,4.12vw,3.72rem)]">{section.heading || 'More than a dealership.'}</h2>
          </div>
          <p data-reveal="up" className="lg:col-span-4 lg:col-start-9 text-[14px] text-white/60 leading-relaxed">
            {section.subtitle || 'From the first conversation to years of riding, you deal with one team that knows electric mobility inside out.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* showroom image tile */}
          <div data-reveal="clip" className="relative md:col-span-2 lg:row-span-2 min-h-[380px] rounded-[28px] overflow-hidden">
            <Picture sizes="(min-width: 1024px) 50vw, 100vw" src="/assets/lifestyle/tunwal-riders-monsoon.webp" alt="Riders on Tunwal electric scooters" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10] via-[#0A0F10]/30 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-7 sm:p-9">
              <p className="font-label text-[11px] uppercase tracking-[0.22em] text-[#F5A900] mb-3">Customer-first</p>
              <p className="display-wide text-2xl sm:text-3xl max-w-md leading-tight">Walk in with questions. Ride out with confidence.</p>
            </div>
          </div>

          {items.map((item, idx) => {
            const Icon = ICONS[item.icon] || ShieldCheck;
            return (
              <div key={item._id || item.heading} data-reveal="up" data-delay={(idx % 4) * 0.07} className="spotlight spotlight-border group rounded-[24px] bg-[#121A1C] border border-white/[0.07] p-6 sm:p-7 min-h-[170px] sm:min-h-[220px] flex flex-col justify-between">
                <span className="relative z-[1] w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/10 text-[#F5A900] flex items-center justify-center transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-8deg]">
                  <Icon className="w-5 h-5" />
                </span>
                <div className="relative z-[1] mt-5 sm:mt-8">
                  <h3 className="display-wide text-xl leading-snug mb-2">{item.heading}</h3>
                  <p className="text-sm text-white/55 leading-relaxed">{item.description}</p>
                </div>
              </div>
            );
          })}

          <Link href="/electric-vehicles" data-reveal="up" className="spotlight group rounded-[24px] bg-[#087B45] p-6 sm:p-7 min-h-[220px] flex flex-col justify-between md:col-span-2 lg:col-span-2">
            <div className="relative z-[1] flex items-start justify-between">
              <span className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </span>
              <ArrowUpRight className="w-6 h-6 transition-transform duration-500 group-hover:rotate-45" />
            </div>
            <div className="relative z-[1] mt-8">
              <h3 className="display-wide text-xl sm:text-2xl leading-snug mb-2">Plan your EMI</h3>
              <p className="text-sm text-white/80 leading-relaxed max-w-md">Every vehicle page has an indicative EMI calculator — then our team can talk you through finance options available at the showroom.</p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
