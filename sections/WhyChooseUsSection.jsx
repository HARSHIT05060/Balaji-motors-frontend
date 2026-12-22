import { BatteryCharging, Calendar, Compass, ShieldCheck, Users, Wrench } from 'lucide-react';
import Reveal from '@/components/Reveal';

const ICONS = {
  compass: Compass,
  users: Users,
  calendar: Calendar,
  wrench: Wrench,
  'battery-charging': BatteryCharging,
  'shield-check': ShieldCheck
};

export default function WhyChooseUsSection({ section, features = [] }) {
  const items = features.filter((f) => f.group === 'why_choose_us' && f.isActive !== false);
  if (!items.length) return null;

  return (
    <section className="bg-[#F4F1E9] text-[#101719] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          {section.eyebrow && <p className="eyebrow text-[#087B45] mb-3">{section.eyebrow}</p>}
          <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[#101719] mb-4">
            {section.heading || 'Why Choose Balaji EV Motors.'}
          </h2>
          {section.subtitle && <p className="text-sm sm:text-base text-[#5C6661] leading-relaxed">{section.subtitle}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, idx) => {
            const Icon = ICONS[item.icon] || ShieldCheck;
            return (
              <Reveal key={item._id || idx} delay={idx * 60}>
                <div className="rounded-[26px] bg-white border border-[#101719]/10 p-7 h-full hover:shadow-lg hover:border-[#087B45]/30 transition">
                  <div className="w-12 h-12 rounded-2xl bg-[#101719] text-[#F5A900] flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif-display text-2xl text-[#101719] mb-2">{item.heading}</h3>
                  <p className="text-sm text-[#5C6661] leading-relaxed">{item.description}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
