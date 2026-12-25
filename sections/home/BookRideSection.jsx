'use client';
import { useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import { useToast } from '@/context/ToastContext';
import { useReveal } from '@/components/motion/useReveal';
import { getWhatsAppUrl } from '@/utils/format';
import { cleanName } from './homeUtils';
import Picture from '@/components/Picture';

const EMPTY = { name: '', phone: '', product: '', city: '', preferredDate: '', website: '' };

export default function BookRideSection({ products = [], settings = {} }) {
  const root = useRef(null);
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [ref, setRef] = useState('');
  useReveal(root);

  const today = new Date().toISOString().split('T')[0];
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const selected = products.find((p) => p._id === form.product);

  const waMessage = `Hello Balaji EV Motors, I'd like to book a test ride${selected ? ` for the ${cleanName(selected.name)}` : ''}${form.city ? ` in ${form.city}` : ''}${form.preferredDate ? ` on ${form.preferredDate}` : ''}.${form.name ? ` — ${form.name}` : ''}`;
  const waUrl = getWhatsAppUrl(settings?.whatsappNumber, waMessage);

  const submit = async (e) => {
    e.preventDefault();
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10) {
      toast?.error('Please enter a valid 10-digit mobile number.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await publicApi.submitTestRide({
        ...form,
        productName: selected ? selected.name : '',
        preferredTime: 'Flexible — advisor to confirm',
        message: 'Booked from homepage test-ride panel'
      });
      setRef(res.data?.bookingId || 'CONFIRMED');
      toast?.success(res.message || 'Test ride requested!');
    } catch (err) {
      toast?.error(err.message || 'Could not submit your booking. Please try WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section ref={root} id="book-test-ride" className="relative z-10 -mt-10 rounded-t-[40px] sm:rounded-t-[64px] bg-[#0A0F10] text-white pt-24 sm:pt-32 pb-20 overflow-hidden">
      <div aria-hidden="true" className="absolute right-0 top-0 w-[60vw] h-full pointer-events-none">
        <Picture sizes="(min-width: 1024px) 50vw, 100vw" src="/assets/products/storm-xl/storm-xl-studio.webp" alt="" loading="lazy" className="absolute inset-0 w-full h-full object-contain object-right-bottom p-[6%] opacity-30 [mask-image:linear-gradient(90deg,transparent,#000_45%)]" />
      </div>
      <div aria-hidden="true" className="absolute left-0 bottom-0 w-[40vw] h-[40vw] rounded-full bg-[#F5A900]/[0.07] blur-[140px]" />

      <div className="relative max-w-[1400px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5">
          <p data-reveal="up" className="eyebrow text-[#F5A900] mb-5">
            <span className="tri-stripe"><i /><i /><i /></span>
            Book a test ride
          </p>
          <h2 data-split className="display-x text-[clamp(2.11rem,4.44vw,4.18rem)] mb-6">Feel it before you buy it.</h2>
          <p data-reveal="up" className="text-[14px] text-white/65 leading-relaxed max-w-md mb-8">
            Pick a model and a date. Our advisor will call to confirm your slot — no obligation, no pressure.
          </p>
          {waUrl && (
            <a data-reveal="up" data-magnetic href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-outline-light !py-3.5 !px-6">
              <MessageCircle className="w-4 h-4 text-[#25D366]" /> Prefer WhatsApp? Message us
            </a>
          )}
        </div>

        <div data-reveal="up" className="lg:col-span-6 lg:col-start-7">
          {ref ? (
            <div className="glass-dark rounded-[32px] p-8 sm:p-12 text-center">
              <span className="w-16 h-16 rounded-full bg-[#F5A900] text-[#101719] flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8" />
              </span>
              <h3 className="display-wide text-3xl mb-3">You&apos;re on the list.</h3>
              <p className="text-white/65 text-sm mb-6">Our showroom advisor will contact you shortly to confirm your test ride.</p>
              <p className="inline-block px-5 py-2 rounded-full bg-white/10 text-[#F5A900] font-label font-bold text-sm">Reference: {ref}</p>
              <div className="mt-8">
                <button type="button" onClick={() => { setRef(''); setForm(EMPTY); }} className="btn-outline-light">Book another ride</button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="glass-dark rounded-[32px] p-6 sm:p-10 grid grid-cols-1 sm:grid-cols-2 gap-4" noValidate={false}>
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} className="hidden" />
              <label className="block">
                <span className="block font-label text-[11px] uppercase tracking-[0.18em] text-white/55 mb-2">Your name *</span>
                <input required autoComplete="name" className="field-dark" placeholder="Full name" value={form.name} onChange={set('name')} />
              </label>
              <label className="block">
                <span className="block font-label text-[11px] uppercase tracking-[0.18em] text-white/55 mb-2">Mobile number *</span>
                <input required type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9+\-\s]{10,15}" className="field-dark" placeholder="10-digit mobile" value={form.phone} onChange={set('phone')} />
              </label>
              <label className="block sm:col-span-2">
                <span className="block font-label text-[11px] uppercase tracking-[0.18em] text-white/55 mb-2">Interested vehicle</span>
                <select className="field-dark" value={form.product} onChange={set('product')}>
                  <option value="">Not sure yet — help me choose</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>{cleanName(p.name)}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block font-label text-[11px] uppercase tracking-[0.18em] text-white/55 mb-2">City</span>
                <input autoComplete="address-level2" className="field-dark" placeholder="Your city / area" value={form.city} onChange={set('city')} />
              </label>
              <label className="block">
                <span className="block font-label text-[11px] uppercase tracking-[0.18em] text-white/55 mb-2">Preferred date *</span>
                <input required type="date" min={today} className="field-dark" value={form.preferredDate} onChange={set('preferredDate')} />
              </label>
              <button data-magnetic="0.15" type="submit" disabled={submitting} className="btn-lime sm:col-span-2 !py-4 mt-2 disabled:opacity-60">
                {submitting ? 'Booking…' : 'Book My Test Ride'} <ArrowUpRight className="w-4 h-4" />
              </button>
              <p className="sm:col-span-2 text-[11px] text-white/40 text-center">We only use your details to arrange your test ride.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
