'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import BrandLogo from '@/components/BrandLogo';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      toast?.success('Welcome back to Balaji EV Motors CMS');
      router.replace('/admin');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B2924] text-white flex items-center justify-center p-5 relative overflow-hidden">
      <div className="absolute -top-40 right-0 w-[600px] h-[600px] rounded-full bg-[#1C6453]/30 blur-[130px]" />
      <div className="w-full max-w-md relative z-10">
        <div className="mb-8 text-center flex flex-col items-center">
          <BrandLogo businessName="Balaji EV Motors" variant="light" href="/" />
          <p className="text-xs uppercase tracking-[0.2em] text-[#C7F000] mt-5 font-label font-semibold">Admin Panel & CMS</p>
        </div>

        <div className="glass-dark rounded-[32px] p-7 sm:p-9 shadow-2xl">
          <h1 className="font-serif-display text-3xl mb-1.5">Sign in</h1>
          <p className="text-sm text-white/65 mb-6">Manage vehicles, banners, homepage sections, and leads.</p>

          {error && (
            <div className="mb-4 rounded-xl bg-red-500/20 border border-red-400/40 text-red-100 px-4 py-3 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[11px] uppercase tracking-wider font-semibold text-white/70 block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@balajievmotors.com"
                  className="w-full rounded-xl bg-white/10 border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder-white/40 outline-none focus:border-[#C7F000]"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider font-semibold text-white/70 block mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-white/10 border border-white/15 pl-10 pr-11 py-3 text-sm text-white placeholder-white/40 outline-none focus:border-[#C7F000]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button disabled={submitting} type="submit" className="btn-lime w-full !py-3.5 mt-2">
              {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10 text-center">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-[#C7F000] transition">
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
