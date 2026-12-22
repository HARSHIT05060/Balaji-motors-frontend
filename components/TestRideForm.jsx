'use client';
import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2 } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import { useToast } from '@/context/ToastContext';

const TIME_SLOTS = ['10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:30 PM', '05:00 PM', '06:00 PM'];

export default function TestRideForm({ products = [], initialProductSlug = '', dark = false }) {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [successRef, setSuccessRef] = useState('');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    product: '',
    variant: '',
    preferredDate: '',
    preferredTime: '11:00 AM',
    message: '',
    website: ''
  });

  useEffect(() => {
    if (initialProductSlug && products.length) {
      const found = products.find((p) => p.slug === initialProductSlug);
      if (found) setForm((prev) => ({ ...prev, product: found._id }));
    }
  }, [initialProductSlug, products]);

  const selectedProduct = products.find((p) => p._id === form.product);
  const variants = (selectedProduct?.variants || []).filter((v) => v.status !== 'inactive');

  const today = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await publicApi.submitTestRide(form);
      setSuccessRef(res.data?.bookingId || 'CONFIRMED');
      toast?.success(res.message || 'Test ride requested successfully!');
    } catch (err) {
      toast?.error(err.message || 'Could not submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successRef) {
    return (
      <div className={`rounded-[28px] p-8 sm:p-10 text-center border ${dark ? 'bg-[#1A2326] border-[#F5A900]/30 text-white' : 'bg-white border-[#101719]/15'}`}>
        <div className="w-16 h-16 rounded-full bg-[#F5A900] text-[#101719] flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-serif-display text-3xl mb-2">Test Ride Requested!</h3>
        <p className={`text-sm mb-4 ${dark ? 'text-white/75' : 'text-[#5C6661]'}`}>
          Our showroom advisor will contact you shortly to confirm your slot.
        </p>
        <div className={`inline-block px-5 py-2 rounded-full text-sm font-label font-semibold ${dark ? 'bg-white/10 text-[#F5A900]' : 'bg-[#101719] text-[#F5A900]'}`}>
          Reference ID: {successRef}
        </div>
        <div className="mt-6">
          <button
            type="button"
            onClick={() => {
              setSuccessRef('');
              setForm({ name: '', phone: '', email: '', city: '', product: '', variant: '', preferredDate: '', preferredTime: '11:00 AM', message: '', website: '' });
            }}
            className={dark ? 'btn-outline-light' : 'btn-outline-dark'}
          >
            Book Another Slot
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`rounded-[28px] p-6 sm:p-9 border space-y-5 ${dark ? 'glass-dark text-white' : 'bg-white border-[#101719]/10 shadow-sm text-[#101719]'}`}>
      <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="hidden" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={`admin-label ${dark ? '!text-white/70' : ''}`}>Full Name *</label>
          <input required className="admin-input" placeholder="Enter your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className={`admin-label ${dark ? '!text-white/70' : ''}`}>Mobile Number *</label>
          <input required className="admin-input" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={`admin-label ${dark ? '!text-white/70' : ''}`}>Email</label>
          <input type="email" className="admin-input" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className={`admin-label ${dark ? '!text-white/70' : ''}`}>City</label>
          <input className="admin-input" placeholder="Your city / area" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={`admin-label ${dark ? '!text-white/70' : ''}`}>Interested Vehicle</label>
          <select className="admin-input" value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value, variant: '' })}>
            <option value="">Select a vehicle</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={`admin-label ${dark ? '!text-white/70' : ''}`}>Preferred Colour Variant</label>
          <select className="admin-input" value={form.variant} onChange={(e) => setForm({ ...form, variant: e.target.value })} disabled={!variants.length}>
            <option value="">{variants.length ? 'Any colour' : 'No colour variants listed'}</option>
            {variants.map((v) => (
              <option key={v._id} value={v._id}>{v.name || v.color?.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={`admin-label ${dark ? '!text-white/70' : ''}`}>Preferred Date *</label>
          <input required type="date" min={today} className="admin-input" value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} />
        </div>
        <div>
          <label className={`admin-label ${dark ? '!text-white/70' : ''}`}>Preferred Time *</label>
          <select required className="admin-input" value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}>
            {TIME_SLOTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={`admin-label ${dark ? '!text-white/70' : ''}`}>Additional Message</label>
        <textarea rows={3} className="admin-input" placeholder="Any specific questions before your visit?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      </div>

      <button disabled={submitting} type="submit" className={dark ? 'btn-lime w-full !py-3.5' : 'btn-forest w-full !py-3.5'}>
        <Calendar className="w-4 h-4" />
        {submitting ? 'Booking...' : 'Confirm Test Ride Request'}
      </button>
    </form>
  );
}
