'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import {
  BUSINESS_TYPES,
  DEALER_CATEGORIES,
  EXPERIENCE_OPTIONS,
  INDIAN_STATES,
  INVESTMENT_RANGES,
  SHOWROOM_OPTIONS,
  markDealerApplied
} from '@/lib/dealer';

const EMPTY = {
  name: '', phone: '', whatsapp: '', sameAsPhone: true, email: '',
  businessName: '', businessType: '', experience: '', businessCategory: '',
  state: '', city: '', area: '', address: '', pincode: '',
  categories: [], showroom: '', spaceAvailable: '', investmentRange: '', preferredLocation: '', message: '',
  consent: false, website: ''
};

const mobile = (v) => {
  const d = String(v || '').replace(/\D/g, '');
  const n = d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d;
  return /^[6-9]\d{9}$/.test(n);
};

// Same rules as the API (backend/controllers/dealerEnquiryController.js).
function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your full name.';
  if (!mobile(f.phone)) e.phone = 'Please enter a valid 10-digit mobile number.';
  if (!f.sameAsPhone && f.whatsapp && !mobile(f.whatsapp)) e.whatsapp = 'Please enter a valid 10-digit WhatsApp number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Please enter a valid email address.';
  if (!f.state) e.state = 'Please select your state.';
  if (!f.city.trim()) e.city = 'Please enter your city.';
  if (f.pincode && !/^[1-9]\d{5}$/.test(f.pincode)) e.pincode = 'PIN code must be 6 digits.';
  if (!f.categories.length) e.categories = 'Choose at least one product category.';
  if (!f.showroom) e.showroom = 'Please tell us whether you have a showroom.';
  if (!f.consent) e.consent = 'Please agree so we can contact you about your application.';
  return e;
}

function Field({ id, label, required, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="admin-label">
        {label} {required && <span className="text-[#C8102E]" aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B3261E]">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-[#5C6661]">{hint}</p>
      ) : null}
    </div>
  );
}

function Section({ n, title, children }) {
  return (
    <fieldset className="space-y-4">
      <legend className="flex items-center gap-3 mb-1">
        <span className="w-8 h-8 rounded-full bg-[#101719] text-[#F5A900] font-label text-xs font-bold flex items-center justify-center">{n}</span>
        <span className="font-label text-[13px] font-bold uppercase tracking-[0.16em] text-[#101719]">{title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

export default function DealerForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | done
  const [serverError, setServerError] = useState('');
  const [result, setResult] = useState(null);
  const inFlight = useRef(false);
  const formRef = useRef(null);

  const set = (key) => (e) => {
    const value = e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  };
  const digits = (key, max) => (e) => set(key)(e.target.value.replace(/[^\d+\s-]/g, '').slice(0, max));

  const toggleCategory = (value) => {
    setForm((f) => {
      let next = f.categories.includes(value) ? f.categories.filter((c) => c !== value) : [...f.categories, value];
      // "Multiple" stands on its own; picking a single category clears it
      if (value === 'multiple' && next.includes('multiple')) next = ['multiple'];
      else next = next.filter((c) => c !== 'multiple');
      return { ...f, categories: next };
    });
    if (errors.categories) setErrors((x) => ({ ...x, categories: undefined }));
  };

  const a11y = (key) => ({ 'aria-invalid': !!errors[key] || undefined, 'aria-describedby': errors[key] ? `dl-${key}-error` : undefined });

  const focusFirstError = (errs) => {
    const first = Object.keys(errs)[0];
    const el = formRef.current?.querySelector(`[name="${first}"]`);
    if (el) {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return; // double click / Enter twice
    setServerError('');
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirstError(errs);

    inFlight.current = true;
    setStatus('submitting');
    try {
      const { sameAsPhone, ...rest } = form;
      const res = await publicApi.submitDealerEnquiry({ ...rest, whatsapp: sameAsPhone ? form.phone : form.whatsapp });
      // only a saved application (the API returns its ID) counts as success
      if (!res?.success || !res?.data?.enquiryId) throw new Error(res?.message || 'Your application could not be saved. Please try again.');
      markDealerApplied();
      setResult({ id: res.data.enquiryId, message: res.message });
      setStatus('done');
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      setStatus('idle');
      if (err.status === 422 && err.data?.errors) {
        setErrors(err.data.errors);
        focusFirstError(err.data.errors);
        setServerError('Please correct the highlighted fields.');
      } else if (err.status === 429) {
        setServerError('Too many submissions from this connection. Please try again in a few minutes.');
      } else {
        setServerError(err.message && !/fetch/i.test(err.message) ? err.message : 'We could not reach our server. Please check your connection and try again.');
      }
    } finally {
      inFlight.current = false;
    }
  };

  if (status === 'done' && result) {
    return (
      <div ref={formRef} className="rounded-[28px] bg-white border border-[#101719]/10 shadow-sm p-8 sm:p-12 text-center" role="status">
        <div className="w-16 h-16 rounded-full bg-[#F5A900] text-[#101719] flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
        </div>
        <h3 className="display-wide text-2xl sm:text-3xl text-[#101719] mb-3">Application received</h3>
        <p className="text-[#3F4A47] max-w-md mx-auto leading-relaxed">
          {result.message} Please note that submitting an application does not confirm a dealership.
        </p>
        <p className="mt-6 inline-block px-5 py-2 rounded-full bg-[#101719] text-[#F5A900] text-sm font-label font-semibold">
          Application ID: {result.id}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/electric-vehicles" className="btn-outline-dark">Explore the Tunwal range</Link>
          <Link href="/" className="btn-forest">Back to home</Link>
        </div>
      </div>
    );
  }

  const busy = status === 'submitting';

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="rounded-[28px] bg-white border border-[#101719]/10 shadow-sm p-6 sm:p-10 space-y-10 text-[#101719]" aria-busy={busy}>
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} className="hidden" aria-hidden="true" />

      <Section n="1" title="Personal information">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field id="dl-name" label="Full Name" required error={errors.name}>
            <input id="dl-name" name="name" autoComplete="name" className="admin-input" value={form.name} onChange={set('name')} {...a11y('name')} />
          </Field>
          <Field id="dl-email" label="Email Address" required error={errors.email}>
            <input id="dl-email" name="email" type="email" autoComplete="email" inputMode="email" className="admin-input" value={form.email} onChange={set('email')} {...a11y('email')} />
          </Field>
          <Field id="dl-phone" label="Mobile Number" required error={errors.phone} hint="10-digit Indian mobile number">
            <input id="dl-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" className="admin-input" value={form.phone} onChange={digits('phone', 16)} {...a11y('phone')} />
          </Field>
          <Field id="dl-whatsapp" label="WhatsApp Number" error={errors.whatsapp}>
            <input
              id="dl-whatsapp"
              name="whatsapp"
              type="tel"
              inputMode="tel"
              className="admin-input disabled:opacity-60"
              disabled={form.sameAsPhone}
              value={form.sameAsPhone ? form.phone : form.whatsapp}
              onChange={digits('whatsapp', 16)}
              {...a11y('whatsapp')}
            />
            <label className="mt-2 flex items-center gap-2 text-xs text-[#3F4A47] cursor-pointer">
              <input type="checkbox" className="accent-[#087B45] w-4 h-4" checked={form.sameAsPhone} onChange={set('sameAsPhone')} /> Same as mobile number
            </label>
          </Field>
        </div>
      </Section>

      <Section n="2" title="Business information">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field id="dl-businessName" label="Business / Firm Name">
            <input id="dl-businessName" name="businessName" autoComplete="organization" className="admin-input" value={form.businessName} onChange={set('businessName')} />
          </Field>
          <Field id="dl-businessType" label="Business Type">
            <select id="dl-businessType" name="businessType" className="admin-input" value={form.businessType} onChange={set('businessType')}>
              <option value="">Select</option>
              {BUSINESS_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field id="dl-experience" label="Existing Business Experience">
            <select id="dl-experience" name="experience" className="admin-input" value={form.experience} onChange={set('experience')}>
              <option value="">Select</option>
              {EXPERIENCE_OPTIONS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field id="dl-businessCategory" label="Current Business Category">
            <input id="dl-businessCategory" name="businessCategory" placeholder="e.g. Two-wheeler dealership, retail, logistics" className="admin-input" value={form.businessCategory} onChange={set('businessCategory')} />
          </Field>
        </div>
      </Section>

      <Section n="3" title="Location">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field id="dl-state" label="State" required error={errors.state}>
            <select id="dl-state" name="state" autoComplete="address-level1" className="admin-input" value={form.state} onChange={set('state')} {...a11y('state')}>
              <option value="">Select state</option>
              {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field id="dl-city" label="City" required error={errors.city}>
            <input id="dl-city" name="city" autoComplete="address-level2" className="admin-input" value={form.city} onChange={set('city')} {...a11y('city')} />
          </Field>
          <Field id="dl-area" label="Area / Location">
            <input id="dl-area" name="area" className="admin-input" value={form.area} onChange={set('area')} />
          </Field>
          <Field id="dl-pincode" label="PIN Code" error={errors.pincode}>
            <input id="dl-pincode" name="pincode" inputMode="numeric" autoComplete="postal-code" className="admin-input" value={form.pincode} onChange={(e) => set('pincode')(e.target.value.replace(/\D/g, '').slice(0, 6))} {...a11y('pincode')} />
          </Field>
          <div className="sm:col-span-2">
            <Field id="dl-address" label="Full Address">
              <textarea id="dl-address" name="address" rows={2} autoComplete="street-address" className="admin-input" value={form.address} onChange={set('address')} />
            </Field>
          </div>
        </div>
      </Section>

      <Section n="4" title="Dealership requirements">
        <div>
          <p className="admin-label" id="dl-categories-label">
            Interested Product Category <span className="text-[#C8102E]" aria-hidden="true">*</span>
          </p>
          <div role="group" aria-labelledby="dl-categories-label" aria-describedby={errors.categories ? "dl-categories-error" : undefined} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DEALER_CATEGORIES.map((c) => {
              const on = form.categories.includes(c.value);
              return (
                <label key={c.value} className={`flex items-center gap-3 rounded-2xl border px-4 py-3 cursor-pointer transition ${on ? 'border-[#087B45] bg-[#087B45]/[0.06]' : 'border-[#101719]/12 hover:border-[#101719]/30'}`}>
                  <input type="checkbox" name="categories" className="accent-[#087B45] w-4 h-4" checked={on} onChange={() => toggleCategory(c.value)} />
                  <span className="text-sm font-semibold">{c.label}</span>
                </label>
              );
            })}
          </div>
          {errors.categories && (
            <p id="dl-categories-error" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B3261E]"><AlertCircle className="w-3.5 h-3.5" /> {errors.categories}</p>
          )}
        </div>

        <div>
          <p className="admin-label" id="dl-showroom-label">
            Do you currently own a showroom? <span className="text-[#C8102E]" aria-hidden="true">*</span>
          </p>
          <div role="radiogroup" aria-labelledby="dl-showroom-label" aria-required="true" aria-describedby={errors.showroom ? "dl-showroom-error" : undefined} className="flex flex-wrap gap-2.5">
            {SHOWROOM_OPTIONS.map((o) => (
              <label key={o.value} className={`flex items-center gap-2.5 rounded-full border px-4 py-2.5 cursor-pointer text-sm font-semibold transition ${form.showroom === o.value ? 'border-[#087B45] bg-[#087B45]/[0.06]' : 'border-[#101719]/12 hover:border-[#101719]/30'}`}>
                <input type="radio" name="showroom" value={o.value} className="accent-[#087B45]" checked={form.showroom === o.value} onChange={set('showroom')} />
                {o.label}
              </label>
            ))}
          </div>
          {errors.showroom && (
            <p id="dl-showroom-error" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B3261E]"><AlertCircle className="w-3.5 h-3.5" /> {errors.showroom}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field id="dl-spaceAvailable" label="Available Showroom / Commercial Space">
            <input id="dl-spaceAvailable" name="spaceAvailable" placeholder="e.g. 800 sq ft on main road" className="admin-input" value={form.spaceAvailable} onChange={set('spaceAvailable')} />
          </Field>
          <Field id="dl-investmentRange" label="Approximate Investment Capacity">
            <select id="dl-investmentRange" name="investmentRange" className="admin-input" value={form.investmentRange} onChange={set('investmentRange')}>
              <option value="">Select</option>
              {INVESTMENT_RANGES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field id="dl-preferredLocation" label="Preferred Dealership Location">
              <input id="dl-preferredLocation" name="preferredLocation" placeholder="Town / area where you would like to operate" className="admin-input" value={form.preferredLocation} onChange={set('preferredLocation')} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field id="dl-message" label="Additional Message">
              <textarea id="dl-message" name="message" rows={3} maxLength={2000} className="admin-input" placeholder="Tell us about your plans or any questions" value={form.message} onChange={set('message')} />
            </Field>
          </div>
        </div>
      </Section>

      <div className="space-y-5 border-t border-[#101719]/10 pt-6">
        <div>
          <label className="flex items-start gap-3 text-sm text-[#3F4A47] cursor-pointer">
            <input type="checkbox" name="consent" className="accent-[#087B45] w-4 h-4 mt-0.5 shrink-0" checked={form.consent} onChange={set('consent')} {...a11y('consent')} />
            <span>
              I agree that Balaji EV Motors may store the information above and contact me by phone, WhatsApp or email about this dealership application.
              See our <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-[#087B45]">privacy policy</Link>.
            </span>
          </label>
          {errors.consent && (
            <p id="dl-consent-error" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B3261E]"><AlertCircle className="w-3.5 h-3.5" /> {errors.consent}</p>
          )}
        </div>

        {serverError && (
          <p role="alert" className="flex items-start gap-2 rounded-2xl bg-[#B3261E]/[0.07] border border-[#B3261E]/20 px-4 py-3 text-sm text-[#8C1D18]">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {serverError}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn-forest w-full sm:w-auto !py-3.5 !px-8 disabled:opacity-60 disabled:cursor-wait">
          {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting…</> : <>Submit Application <ArrowRight className="w-4 h-4" /></>}
        </button>
        <p className="text-xs text-[#5C6661]">Applications are reviewed by our team. Submitting this form does not confirm a dealership.</p>
      </div>
    </form>
  );
}
