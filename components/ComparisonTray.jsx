'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Scale, X } from 'lucide-react';
import { useCompare } from '@/context/CompareContext';

export default function ComparisonTray() {
  const { slugs, removeCompare, clearCompare } = useCompare() || { slugs: [] };
  const pathname = usePathname();
  if (!slugs || slugs.length === 0 || pathname === '/compare') return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-2xl w-[calc(100%-2rem)]">
      <div className="bg-[#101719]/95 text-white border border-[#F5A900]/40 backdrop-blur-xl rounded-full px-4 sm:px-6 py-3 shadow-2xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-x-auto">
          <Scale className="w-4 h-4 text-[#F5A900] shrink-0" />
          <span className="text-xs font-semibold font-label uppercase tracking-wider shrink-0">
            Compare ({slugs.length}/3)
          </span>
          <div className="hidden sm:flex items-center gap-1.5">
            {slugs.map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-xs">
                <span className="max-w-[130px] truncate capitalize">{s.replace(/^demo-/, '').replace(/-/g, ' ')}</span>
                <button onClick={() => removeCompare(s)} aria-label={`Remove ${s.replace(/-/g, ' ')} from comparison`}>
                  <X className="w-3 h-3 opacity-75 hover:opacity-100" />
                </button>
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={clearCompare} className="text-xs text-white/60 hover:text-white px-2">
            Clear
          </button>
          <Link href={`/compare?slugs=${slugs.join(',')}`} className="btn-lime !py-1.5 !px-4 !text-xs">
            Compare <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
