'use client';
import { useEffect, useRef, useState } from 'react';
import { X, Send } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import { useToast } from '@/context/ToastContext';
import { formatINR } from '@/utils/format';
import { configurations, mainImage } from '@/utils/product';
import ProductStage from './ProductStage';

const INTENTS = {
  best_price: { eyebrow: 'Get best price', subject: 'Best price request', cta: 'Request my best price', note: 'Our advisor will call you with the on-road price and current offers.' },
  callback: { eyebrow: 'Request a callback', subject: 'Callback request', cta: 'Request callback', note: 'Share your details and our showroom advisor will call you back.' },
  general: { eyebrow: 'Quick enquiry', subject: 'Vehicle enquiry', cta: 'Send enquiry', note: 'Share your details and our showroom advisor will reach out.' }
};

/**
 * Enquiry form. The selected model (and, if it has several, the chosen build) is filled
 * in automatically and sent with the enquiry.
 */
export default function EnquiryModal({ open, onClose, product = null, variant = null, configuration = '', source = 'website_enquiry', intent = 'best_price' }) {
  const toast = useToast();
  const panel = useRef(null);
  const copy = INTENTS[product ? intent : 'general'] || INTENTS.general;
  const builds = configurations(product);
  const [submitting, setSubmitting] = useState(false);
  const [build, setBuild] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', city: '', message: '', website: '' });

  useEffect(() => {
    if (!open) return;
    setBuild(configuration || (builds.length === 1 ? builds[0].name : ''));
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.activeElement;
    panel.current?.querySelector('input:not([tabindex="-1"])')?.focus();
    return () => { window.removeEventListener('keydown', onKey); prev?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product?._id]);

  if (!open) return null;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await publicApi.submitEnquiry({
        ...form,
        product: product?._id || null,
        productName: product?.name || '',
        variant: variant?._id || null,
        variantName: build || variant?.name || '',
        subject: product ? `${copy.subject} — ${product.name}${build ? ` (${build})` : ''}` : copy.subject,
        source
      });
      toast?.success(res.message || 'Thank you — we will be in touch shortly.');
      setForm({ name: '', phone: '', email: '', city: '', message: '', website: '' });
      onClose();
    } catch (err) {
      toast?.error(err.message || 'Could not send your enquiry. Please call us instead.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="enq-title"
        className="bg-[#F4F1E9] text-[#101719] rounded-t-[28px] sm:rounded-[28px] max-w-lg w-full max-h-[94svh] overflow-y-auto shadow-2xl relative"
      >
        <button onClick={onClose} className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/80 hover:bg-white flex items-center justify-center" aria-label="Close">
          <X className="w-4 h-4" />
        </button>

        {product && (
          <ProductStage src={mainImage(product)} alt={`Tunwal ${product.name}`} tone="light" className="h-36 sm:h-44 rounded-t-[28px]" pad="p-[4%]" sizes="(min-width: 640px) 520px, 92vw" />
        )}

        <div className="p-6 sm:p-8">
          <p className="eyebrow text-[#087B45] mb-2">{copy.eyebrow}</p>
          <h3 id="enq-title" className="display-wide text-2xl mb-1">{product ? `Tunwal ${product.name}` : 'Speak with our EV team'}</h3>
          <p className="text-sm text-[#5E6466] mb-6">{copy.note}</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} className="hidden" aria-hidden="true" />

            {builds.length > 1 && (
              <fieldset>
                <legend className="admin-label">Build</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {builds.map((c) => (
                    <label key={c.name} className={`cursor-pointer rounded-2xl border px-4 py-3 text-sm transition ${build === c.name ? 'border-[#101719] bg-white shadow-sm' : 'border-[#101719]/10 bg-white/60 hover:border-[#101719]/30'}`}>
                      <input type="radio" name="build" value={c.name} checked={build === c.name} onChange={() => setBuild(c.name)} className="sr-only" />
                      <span className="block font-semibold">{c.name}</span>
                      <span className="block text-xs text-[#5E6466]">{c.exShowroomPrice ? `${formatINR(c.exShowroomPrice)} ex-showroom` : 'Price on request'}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <div>
              <label className="admin-label" htmlFor="enq-name">Full name *</label>
              <input id="enq-name" required autoComplete="name" className="admin-input" placeholder="Your name" value={form.name} onChange={set('name')} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label" htmlFor="enq-phone">Mobile number *</label>
                <input id="enq-phone" required type="tel" inputMode="tel" autoComplete="tel" className="admin-input" placeholder="+91 …" value={form.phone} onChange={set('phone')} />
              </div>
              <div>
                <label className="admin-label" htmlFor="enq-city">City</label>
                <input id="enq-city" autoComplete="address-level2" className="admin-input" placeholder="Your city" value={form.city} onChange={set('city')} />
              </div>
            </div>
            <div>
              <label className="admin-label" htmlFor="enq-email">Email</label>
              <input id="enq-email" type="email" autoComplete="email" className="admin-input" placeholder="you@example.com" value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label className="admin-label" htmlFor="enq-msg">Message</label>
              <textarea id="enq-msg" rows={3} className="admin-input" placeholder="Colour, finance, exchange, delivery…" value={form.message} onChange={set('message')} />
            </div>
            <button disabled={submitting} type="submit" className="btn-forest w-full">
              {submitting ? 'Sending…' : copy.cta} <Send className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-[#5E6466] text-center">We use your details only to respond to this enquiry.</p>
          </form>
        </div>
      </div>
    </div>
  );
}
