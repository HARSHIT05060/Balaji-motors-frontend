'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Battery, CheckCircle2, Cloud, Compass, Lock, MapPin, ShieldCheck, Thermometer, Zap } from 'lucide-react';
import CurvedDivider from '@/components/CurvedDivider';
import Reveal from '@/components/Reveal';
import { getProductMainImage } from '@/utils/format';

const SECURITY_ITEMS = [
  { icon: Lock, title: 'Smart Unlock', desc: 'Modern keyless convenience on supported models.' },
  { icon: MapPin, title: 'Geo-fence Guidance', desc: 'Connected location awareness where equipped.' },
  { icon: ShieldCheck, title: 'Ride Protection', desc: 'Robust build quality & genuine warranty coverage.' },
  { icon: Cloud, title: 'Service Records', desc: 'Simple periodic inspection support at our desk.' }
];

export default function SmartEcosystemSection({ section, products = [] }) {
  const [rideMode, setRideMode] = useState('Eco');
  const heroProd = (section.productIds || []).find((p) => p && typeof p === 'object') || products[0];
  const imgUrl = getProductMainImage(heroProd);

  return (
    <section className="overflow-hidden">
      {/* PART A — TOP DARK ECOSYSTEM SPLIT (AeroFlux 3/5 Top) */}
      <div className="bg-[#101719] text-white pt-20 lg:pt-24 pb-16 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          <Reveal className="lg:col-span-5 space-y-5">
            <p className="eyebrow text-[#F5A900]">{section.eyebrow || 'SMART RIDE ECOSYSTEM'}</p>
            <h2 className="font-serif-display text-5xl sm:text-6xl font-medium leading-[1.02]">
              Connected.<br />Intelligent.<br />Effortless.
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-md">
              {section.subtitle || 'Balaji EV Motors brings clear battery guidance, ride stats, and showroom care together in one seamless experience.'}
            </p>
            <div className="pt-2">
              <Link href={section.ctaUrl || '/technology'} className="btn-lime">
                {section.ctaText || 'Explore Features'} <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-7 relative">
            <div className="rounded-[34px] overflow-hidden border border-white/15 aspect-[16/10] bg-[#0A0F10] shadow-2xl relative">
              <img src="/images/cockpit.jpg" alt="Smart EV Cockpit Display" className="w-full h-full object-cover object-right" />
              {/* Floating telemetry glass cards — straight from AeroFlux 3/5 */}
              <div className="hidden sm:block absolute top-5 left-5 glass-dark rounded-2xl p-4 w-56 shadow-xl">
                <div className="text-[10px] uppercase tracking-wider text-white/60 mb-2 font-semibold">System Status</div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between"><span className="text-white/80">All Systems</span><span className="text-[#F5A900] inline-flex items-center gap-1">Optimal <CheckCircle2 className="w-3 h-3" /></span></div>
                  <div className="flex items-center justify-between"><span className="text-white/80">Battery Care</span><span className="text-[#F5A900] inline-flex items-center gap-1">Guided <CheckCircle2 className="w-3 h-3" /></span></div>
                  <div className="flex items-center justify-between"><span className="text-white/80">Connectivity</span><span className="text-[#F5A900] inline-flex items-center gap-1">Ready <CheckCircle2 className="w-3 h-3" /></span></div>
                </div>
              </div>
              <div className="hidden sm:block absolute bottom-5 right-5 glass-dark rounded-2xl p-4 w-52 shadow-xl">
                <div className="text-[10px] uppercase tracking-wider text-[#F5A900] font-semibold mb-1">Smart Diagnostics</div>
                <div className="text-xs text-white/85">Periodic checkups available at Balaji EV Service Center.</div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      <CurvedDivider from="#101719" to="#F4F1E9" />

      {/* PART B — MIDDLE SAND/IVORY DASHBOARD MOCKUP (AeroFlux 3/5 Middle) */}
      <div className="bg-[#F4F1E9] text-[#101719] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left copy */}
          <Reveal className="lg:col-span-3 space-y-4">
            <p className="eyebrow text-[#087B45]/80">YOUR RIDE. YOUR CONTROL.</p>
            <h3 className="font-serif-display text-4xl font-medium leading-[1.08] text-[#101719]">
              Everything at your fingertips.
            </h3>
            <p className="text-sm text-[#5C6661] leading-relaxed">
              Plan your daily rides, switch preferred performance modes, and explore live showroom support cleanly on desktop or mobile.
            </p>
            <div className="pt-2 space-y-2 text-xs text-[#101719] font-medium">
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-[#101719]/10 mr-2">
                <Zap className="w-3.5 h-3.5 text-[#087B45]" /> Indicative Telemetry Preview
              </div>
            </div>
          </Reveal>

          {/* Center Phone UI Mockup */}
          <Reveal delay={80} className="lg:col-span-4 flex justify-center">
            <div className="w-[270px] rounded-[42px] bg-[#101719] text-white p-4 shadow-2xl border-[6px] border-[#1A2326] relative">
              <div className="w-20 h-4 bg-[#1A2326] rounded-full mx-auto mb-3" />
              <div className="text-center font-label text-[10px] tracking-[0.26em] text-white/75 mb-2">BALAJI EV</div>
              <div className="rounded-2xl overflow-hidden bg-[#0A0F10] aspect-[4/3] mb-3 border border-white/10">
                <img src={imgUrl} alt="Vehicle Preview" className="w-full h-full object-cover" />
              </div>
              <div className="flex items-end justify-between mb-2">
                <div>
                  <div className="text-[10px] text-white/55">Est. Range</div>
                  <div className="font-serif-display text-2xl leading-none">{heroProd?.keySpecs?.rangeKm || 135} <span className="text-xs font-sans text-white/60">km</span></div>
                </div>
                <span className="text-xs font-semibold text-[#F5A900]">84%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden mb-4">
                <div className="h-full w-[84%] rounded-full bg-[#F5A900]" />
              </div>
              <div className="grid grid-cols-4 gap-2 mb-4">
                {[Lock, Zap, Battery, Compass].map((Icon, i) => (
                  <div key={i} className={`h-10 rounded-xl flex items-center justify-center ${i === 1 ? 'bg-[#F5A900] text-[#101719]' : 'bg-white/10 text-white/80'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-white/8 p-3 grid grid-cols-3 gap-2 text-center">
                <div><div className="text-xs font-bold">{rideMode}</div><div className="text-[9px] text-white/55">Mode</div></div>
                <div><div className="text-xs font-bold">{heroProd?.keySpecs?.maxSpeed || 75}</div><div className="text-[9px] text-white/55">km/h</div></div>
                <div><div className="text-xs font-bold">{heroProd?.keySpecs?.batteryType || 'LFP'}</div><div className="text-[9px] text-white/55">Cell</div></div>
              </div>
            </div>
          </Reveal>

          {/* Right Ride Intelligence Dark Dashboard Card */}
          <Reveal delay={140} className="lg:col-span-5">
            <div className="rounded-[30px] bg-[#101719] text-white p-6 sm:p-7 shadow-2xl space-y-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#F5A900] font-label mb-1">RIDE INTELLIGENCE</p>
                <h4 className="font-serif-display text-2xl sm:text-3xl">Smarter data. Cleaner rides.</h4>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/8 border border-white/10 p-3.5">
                  <Battery className="w-4 h-4 text-[#F5A900] mb-2" />
                  <div className="font-label text-xl font-bold">85%</div>
                  <div className="text-[10px] text-white/55">Demo Charge</div>
                </div>
                <div className="rounded-2xl bg-white/8 border border-white/10 p-3.5">
                  <Zap className="w-4 h-4 text-[#F5A900] mb-2" />
                  <div className="font-label text-xl font-bold">{rideMode}</div>
                  <div className="text-[10px] text-white/55">Ride Mode</div>
                </div>
                <div className="rounded-2xl bg-white/8 border border-white/10 p-3.5">
                  <Thermometer className="w-4 h-4 text-[#F5A900] mb-2" />
                  <div className="font-label text-xl font-bold">28°C</div>
                  <div className="text-[10px] text-white/55">Optimal</div>
                </div>
              </div>

              {/* Interactive mode switcher */}
              <div className="flex items-center gap-2 bg-white/8 rounded-full p-1">
                {['Eco', 'City', 'Sport'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setRideMode(m)}
                    className={`flex-1 py-2 rounded-full text-xs font-label font-semibold transition ${
                      rideMode === m ? 'bg-[#F5A900] text-[#101719]' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {m} Mode
                  </button>
                ))}
              </div>

              {/* Navigation visual preview */}
              <div className="rounded-2xl bg-[#0A0F10] border border-white/10 p-4 relative overflow-hidden">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-white/80 font-medium">Sample Daily Commute Route</span>
                  <span className="text-[#F5A900]">Low Battery Use</span>
                </div>
                <svg viewBox="0 0 360 72" className="w-full h-16">
                  <path d="M8 58 Q 65 18, 128 42 T 250 28 T 350 18" fill="none" stroke="#F5A900" strokeWidth="3.5" strokeLinecap="round" />
                  <circle cx="8" cy="58" r="5" fill="#FFFFFF" />
                  <circle cx="350" cy="18" r="6" fill="#F5A900" />
                </svg>
                <div className="text-[10px] text-white/45">Illustrative UI preview — actual connected features vary by model.</div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      <CurvedDivider from="#F4F1E9" to="#101719" flip />

      {/* PART C — BOTTOM DARK PEACE OF MIND STRIP (AeroFlux 3/5 Bottom) */}
      <div className="bg-[#101719] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <Reveal className="lg:col-span-4 space-y-3">
            <p className="eyebrow text-[#F5A900]">SECURE. SEAMLESS. SMART.</p>
            <h3 className="font-serif-display text-3xl sm:text-4xl font-medium">Built for peace of mind.</h3>
            <p className="text-sm text-white/70">Practical safety and dealership care that protect your ride every day.</p>
          </Reveal>

          <Reveal delay={80} className="lg:col-span-5 grid grid-cols-2 gap-4">
            {SECURITY_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="glass-dark rounded-2xl p-4">
                  <Icon className="w-5 h-5 text-[#F5A900] mb-2.5" />
                  <div className="text-xs font-semibold text-white mb-1">{item.title}</div>
                  <div className="text-[11px] text-white/60 leading-snug">{item.desc}</div>
                </div>
              );
            })}
          </Reveal>

          <Reveal delay={140} className="lg:col-span-3">
            <div className="rounded-[24px] overflow-hidden border border-white/15 aspect-[4/3] bg-[#0A0F10]">
              <img src="/images/scooter-shield-rear.jpg" alt="EV Ride Protection" className="w-full h-full object-cover" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
