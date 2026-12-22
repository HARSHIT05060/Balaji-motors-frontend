'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, HelpCircle, X } from 'lucide-react';
import { guideFor } from './guides';

// The "?" button in every Admin page header: a step-by-step guide for that page.
// Opens by itself the first time someone visits "Add product".
export default function AdminHelp() {
  const pathname = usePathname();
  const guide = guideFor(pathname);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(-1); // -1 = overview (intro + "before you start")

  useEffect(() => {
    if (pathname !== '/admin/products/new') return;
    if (localStorage.getItem('bev_guide_product_seen')) return;
    localStorage.setItem('bev_guide_product_seen', '1');
    setStep(-1);
    setOpen(true);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowRight') setStep((s) => Math.min(s + 1, guide.steps.length - 1));
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(s - 1, -1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, guide.steps.length]);

  const show = () => { setStep(-1); setOpen(true); };
  const current = step >= 0 ? guide.steps[step] : null;
  const last = step === guide.steps.length - 1;

  return (
    <>
      <button
        type="button"
        onClick={show}
        className="w-10 h-10 rounded-full bg-[#0B2924] text-[#C7F000] hover:bg-[#123B32] flex items-center justify-center shadow-sm shrink-0"
        aria-label="How to use this page"
        title="How to use this page"
      >
        <HelpCircle className="w-5 h-5" />
      </button>

      {/* portal: the header's backdrop-blur would otherwise trap position:fixed inside it */}
      {open && createPortal(
        <div className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-title"
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-2xl rounded-t-[24px] sm:rounded-[24px] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
          >
            <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-[#0B2924]/10">
              <div>
                <p className="text-[11px] font-label font-bold uppercase tracking-[0.18em] text-[#087B45]">Step-by-step guide</p>
                <h2 id="guide-title" className="font-serif-display text-2xl text-[#0B2924] mt-1">{guide.title}</h2>
              </div>
              <button onClick={() => setOpen(false)} className="w-9 h-9 rounded-full hover:bg-[#F5F2E9] flex items-center justify-center text-[#0B2924]" aria-label="Close guide">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* step list */}
            <div className="px-6 pt-4 flex gap-1.5 flex-wrap">
              <button onClick={() => setStep(-1)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${step === -1 ? 'bg-[#0B2924] text-white' : 'bg-[#F5F2E9] text-[#0B2924] hover:bg-[#ECE7DA]'}`}>
                Start
              </button>
              {guide.steps.map((s, i) => (
                <button
                  key={s.title}
                  onClick={() => setStep(i)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${step === i ? 'bg-[#0B2924] text-white' : i < step ? 'bg-[#E6F4EC] text-[#087B45]' : 'bg-[#F5F2E9] text-[#0B2924] hover:bg-[#ECE7DA]'}`}
                >
                  {i + 1}. {s.title.replace(/ \(optional\)$/, '')}
                </button>
              ))}
            </div>

            <div className="px-6 py-5 overflow-y-auto flex-1 min-h-0 text-[15px] leading-relaxed text-[#2A3330]">
              {step === -1 ? (
                <>
                  {guide.intro && <p>{guide.intro}</p>}
                  {guide.before?.length > 0 && (
                    <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4">
                      <p className="flex items-center gap-2 font-semibold text-amber-950"><AlertTriangle className="w-4 h-4" /> Before you start</p>
                      <ul className="mt-2 space-y-2">
                        {guide.before.map((b) => (
                          <li key={b.text} className="flex items-start gap-2 text-amber-950">
                            <Check className="w-4 h-4 mt-1 shrink-0" />
                            <span>
                              {b.text}{' '}
                              {b.href && <Link href={b.href} onClick={() => setOpen(false)} className="underline font-semibold whitespace-nowrap">{b.link}</Link>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <ol className="mt-5 space-y-2">
                    {guide.steps.map((s, i) => (
                      <li key={s.title}>
                        <button onClick={() => setStep(i)} className="w-full text-left flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-[#F5F2E9]">
                          <span className="w-7 h-7 rounded-full bg-[#0B2924] text-[#C7F000] text-sm font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                          <span className="font-semibold text-[#0B2924]">{s.title}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-[#0B2924] text-[#C7F000] font-bold flex items-center justify-center shrink-0">{step + 1}</span>
                    <h3 className="font-semibold text-lg text-[#0B2924]">{current.title}</h3>
                  </div>
                  <p className="mt-3">{current.body}</p>
                  {current.tips?.length > 0 && (
                    <ul className="mt-4 space-y-2 rounded-2xl bg-[#F5F2E9] p-4 text-[14px]">
                      {current.tips.map((t) => (
                        <li key={t} className="flex items-start gap-2"><Check className="w-4 h-4 mt-0.5 text-[#087B45] shrink-0" /><span>{t}</span></li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#0B2924]/10 flex items-center justify-between gap-3">
              <button
                onClick={() => setStep((s) => Math.max(s - 1, -1))}
                disabled={step === -1}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-[#0B2924] hover:bg-[#F5F2E9] disabled:opacity-30"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <span className="text-xs text-[#5C6661]">{step === -1 ? `${guide.steps.length} steps` : `Step ${step + 1} of ${guide.steps.length}`}</span>
              {last ? (
                <button onClick={() => setOpen(false)} className="btn-forest !py-2 !px-5 !text-sm">Done</button>
              ) : (
                <button onClick={() => setStep((s) => s + 1)} className="btn-forest !py-2 !px-5 !text-sm">
                  {step === -1 ? 'Start' : 'Next'} <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
