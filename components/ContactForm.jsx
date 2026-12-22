'use client';
import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import { useToast } from '@/context/ToastContext';

export default function ContactForm({ source = 'contact_form' }) {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', city: '', subject: '', message: '', website: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await publicApi.submitContact({ ...form, source });
      setRefId(res.data?.enquiryId || 'RECEIVED');
      toast?.success(res.message || 'Message sent!');
    } catch (err) {
      toast?.error(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (refId) {
    return (
      <div className="rounded-[28px] bg-white border border-[#101719]/15 p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-[#101719] text-[#F5A900] flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h3 className="font-serif-display text-3xl mb-2">Message Received</h3>
        <p className="text-sm text-[#5C6661] mb-4">Thank you for contacting Balaji EV Motors. Reference: <strong>{refId}</strong></p>
        <button onClick={() => { setRefId(''); setForm({ name: '', phone: '', email: '', city: '', subject: '', message: '', website: '' }); }} className="btn-outline-dark">
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[28px] bg-white border border-[#101719]/10 p-6 sm:p-9 shadow-sm space-y-4">
      <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="hidden" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="admin-label">Full Name *</label>
          <input required className="admin-input" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="admin-label">Mobile Number *</label>
          <input required className="admin-input" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="admin-label">Email</label>
          <input type="email" className="admin-input" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="admin-label">City</label>
          <input className="admin-input" placeholder="Your city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="admin-label">Subject</label>
        <input className="admin-input" placeholder="Sales, Service, Battery Guidance, Accessories..." value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
      </div>
      <div>
        <label className="admin-label">Message *</label>
        <textarea required rows={4} className="admin-input" placeholder="How can we help you today?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      </div>
      <button disabled={submitting} type="submit" className="btn-forest w-full !py-3.5">
        {submitting ? 'Sending...' : 'Send Message'} <Send className="w-4 h-4" />
      </button>
    </form>
  );
}
