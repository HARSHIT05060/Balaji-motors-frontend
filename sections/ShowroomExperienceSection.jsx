'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Sparkles, Users, Wrench } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/utils/format';
import CurvedDivider from '@/components/CurvedDivider';
import Reveal from '@/components/Reveal';

const TIMES = ['10:00 AM', '11:00 AM', '12:30 PM', '03:00 PM', '04:30 PM', '06:00 PM'];

export default function ShowroomExperienceSection({ section, blogs = [], products = [] }) {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [bookedRef, setBookedRef] = useState('');
  const [visit, setVisit] = useState({
    name: '',
    phone: '',
    city: '',
    preferredDate: '',
    preferredTime: '11:00 AM',
    product: ''
  });

  const handleBookVisit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await publicApi.submitTestRide({
        ...visit,
        message: 'Booked via homepage Experience Showroom widget'
      });
      setBookedRef(res.data?.bookingId || 'BOOKED');
      toast?.success('Showroom visit requested!');
    } catch (err) {
      toast?.error(err.message || 'Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <section className="overflow-hidden">
      {/* PART A — DARK SHOWROOM HERO WITH LIVE BOOKING WIDGET (AeroFlux 4/5 Top) */}
      <div className="bg-[#101719] text-white relative py-20 lg:py-24 overflow-hidden">
        <img
          src={section.image?.url || '/images/hero-showroom.jpg'}
          alt="Balaji EV Motors Showroom"
          className="absolute inset-0 w-full h-full object-cover object-[70%_center] opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0F10]/92 via-[#101719]/52 to-transparent" />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <Reveal className="lg:col-span-5 space-y-6">
            <p className="eyebrow text-[#F5A900]">{section.eyebrow || 'VISIT. DISCOVER. BELONG.'}</p>
            <h2 className="font-serif-display text-5xl sm:text-6xl font-medium leading-[1.03]">
              {section.heading || 'Experience Balaji EV.'}
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-md">
              {section.subtitle || 'Step into the future of urban mobility. Visit our showroom, explore real stories, and schedule a personal test ride.'}
            </p>

            {/* Floating glass booking widget */}
            <div className="glass-dark rounded-[26px] p-5 sm:p-6 shadow-2xl border border-white/20 max-w-md">
              {bookedRef ? (
                <div className="text-center py-4 space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#F5A900] mx-auto" />
                  <div className="font-serif-display text-2xl">Visit Requested!</div>
                  <div className="text-xs text-white/75">Reference: <strong className="text-[#F5A900]">{bookedRef}</strong></div>
                  <button onClick={() => setBookedRef('')} className="text-xs text-[#F5A900] underline pt-1">Book another slot</button>
                </div>
              ) : (
                <form onSubmit={handleBookVisit} className="space-y-3">
                  <div className="text-sm font-semibold text-white">Visit Our Showroom</div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      placeholder="Your Name *"
                      value={visit.name}
                      onChange={(e) => setVisit({ ...visit, name: e.target.value })}
                      className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs text-white placeholder-white/50 outline-none focus:border-[#F5A900]"
                    />
                    <input
                      required
                      placeholder="Mobile No. *"
                      value={visit.phone}
                      onChange={(e) => setVisit({ ...visit, phone: e.target.value })}
                      className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs text-white placeholder-white/50 outline-none focus:border-[#F5A900]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      type="date"
                      min={today}
                      value={visit.preferredDate}
                      onChange={(e) => setVisit({ ...visit, preferredDate: e.target.value })}
                      className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-[#F5A900]"
                    />
                    <select
                      value={visit.preferredTime}
                      onChange={(e) => setVisit({ ...visit, preferredTime: e.target.value })}
                      className="rounded-xl bg-[#1A2326] border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-[#F5A900]"
                    >
                      {TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <select
                    value={visit.product}
                    onChange={(e) => setVisit({ ...visit, product: e.target.value })}
                    className="w-full rounded-xl bg-[#1A2326] border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-[#F5A900]"
                  >
                    <option value="">Choose a vehicle (optional)</option>
                    {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                  <button disabled={submitting} type="submit" className="btn-lime w-full !py-2.5 !text-xs">
                    {submitting ? 'Booking...' : 'Book Your Visit'} <ArrowUpRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 lg:pt-48">
            {[
              { icon: Sparkles, title: 'Live Product Experience', sub: 'Touch, test, and ride our electric lineup.' },
              { icon: Users, title: 'Expert Guidance', sub: 'Honest walkthroughs from EV advisors.' },
              { icon: Wrench, title: 'Service Readiness', sub: 'Dedicated local maintenance & battery care.' }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="glass-dark rounded-2xl p-4">
                  <Icon className="w-5 h-5 text-[#F5A900] mb-2" />
                  <div className="text-xs font-semibold text-white">{item.title}</div>
                  <div className="text-[11px] text-white/65 mt-0.5">{item.sub}</div>
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>

      <CurvedDivider from="#101719" to="#F4F1E9" />

      {/* PART B — "FROM OUR JOURNAL" + DARK COMMUNITY CARD (AeroFlux 4/5 Middle) */}
      <div className="bg-[#F4F1E9] text-[#101719] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: From Our Journal */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-3xl sm:text-4xl text-[#101719] inline-flex items-center gap-3">
                  From Our Journal
                  <span className="w-8 h-8 rounded-full bg-[#101719] text-[#F5A900] flex items-center justify-center">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </h3>
                <Link href="/blog" className="text-xs font-label font-semibold text-[#087B45] hover:underline">
                  View All Articles →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {blogs.slice(0, 3).map((b) => (
                  <Link key={b._id} href={`/blog/${b.slug}`} className="group block space-y-2.5">
                    <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-[#101719] shadow-sm">
                      <img src={b.featuredImage?.url || '/images/cockpit.jpg'} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    </div>
                    <h4 className="font-serif-display text-base text-[#101719] leading-snug line-clamp-2 group-hover:underline">
                      {b.title}
                    </h4>
                    <div className="text-[11px] text-[#5C6661] flex items-center justify-between">
                      <span>{formatDate(b.publishedAt || b.createdAt)}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Right: Dark Showroom & Events Card */}
            <div className="lg:col-span-5">
              <div className="rounded-[30px] bg-[#101719] text-white p-6 sm:p-7 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif-display text-2xl">Showroom & Events</h4>
                  <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 text-[#F5A900]">Schedule</span>
                </div>
                <div className="space-y-2.5">
                  {[
                    { title: 'Weekend Test Ride Days', time: 'Sat & Sun · 10:00 AM – 6:00 PM', status: 'Open' },
                    { title: 'Home Charging Walkthrough', time: 'By Appointment · Daily', status: 'Open' },
                    { title: 'Seasonal EV Checkup Camp', time: 'Enquire for next date', status: 'Limited' }
                  ].map((ev, i) => (
                    <div key={i} className="rounded-2xl bg-white/8 border border-white/10 px-4 py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-semibold text-white">{ev.title}</div>
                        <div className="text-[11px] text-white/55">{ev.time}</div>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${ev.status === 'Open' ? 'bg-[#F5A900]/20 text-[#F5A900]' : 'bg-white/15 text-white/80'}`}>
                        {ev.status}
                      </span>
                    </div>
                  ))}
                </div>
                <Link href="/book-test-ride" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A900] hover:underline pt-1">
                  Reserve Your Slot <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* PART C — BOTTOM FLOATING MEMBERSHIP / CARE PASS PILL BANNER (AeroFlux 4/5 Bottom) */}
          <Reveal>
            <div className="rounded-[36px] bg-gradient-to-r from-[#101719] via-[#1F292C] to-[#101719] text-white p-6 sm:p-9 shadow-2xl border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-4 space-y-3">
                <h4 className="font-serif-display text-2xl sm:text-3xl leading-tight">
                  Not Just a Ride.<br />It&apos;s Ownership Care.
                </h4>
                <p className="text-xs text-white/70">Priority service scheduling, battery guidance, and genuine accessories support.</p>
                <Link href="/service-support" className="btn-lime !py-2.5 !px-5 !text-xs">
                  Explore Support <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="lg:col-span-3">
                <img src="/images/member-card.svg" alt="Balaji EV Ownership Care Pass" className="w-full max-w-[260px] mx-auto rounded-2xl shadow-xl" />
              </div>

              <div className="lg:col-span-3 space-y-2.5 text-xs text-white/85">
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#F5A900]" /> Priority Service & Support</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#F5A900]" /> Battery Health Guidance</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#F5A900]" /> Genuine Accessories</div>
              </div>

              <div className="lg:col-span-2 lg:text-right space-y-2">
                <div className="text-xs text-white/70">Prefer to test ride first?</div>
                <Link href="/book-test-ride" className="btn-outline-light !py-2 !px-4 !text-xs w-full lg:w-auto">
                  Test Ride Now <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
