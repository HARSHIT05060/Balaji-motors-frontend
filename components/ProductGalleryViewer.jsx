'use client';
import { useEffect, useRef, useState } from 'react';
import { Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import LightboxModal from './LightboxModal';
import ProductStage from './ProductStage';

export default function ProductGalleryViewer({ images = [], productName = 'Vehicle', tone = 'dark' }) {
  const list = images.filter((i) => i?.url);
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const touchX = useRef(0);

  useEffect(() => setIdx(0), [images]);
  if (!list.length) return null;

  const current = list[idx] || list[0];
  const go = (d) => setIdx((p) => (p + d + list.length) % list.length);
  const dark = tone === 'dark';

  return (
    <div className="space-y-3">
      <div
        className="relative group rounded-[28px] overflow-hidden"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const d = e.changedTouches[0].clientX - touchX.current;
          if (list.length > 1 && Math.abs(d) > 40) go(d < 0 ? 1 : -1);
        }}
      >
        <button type="button" onClick={() => setLightbox(true)} className="block w-full cursor-zoom-in" aria-label={`Open ${current.alt || productName} full screen`}>
          <ProductStage key={current.url} src={current.url} alt={current.alt || productName} tone={tone} priority sizes="(min-width: 1024px) 56vw, 92vw" className="aspect-[4/3] animate-[fadeIn_.45s_ease]" pad="p-[6%]" />
        </button>

        <span className={`pointer-events-none absolute bottom-4 left-4 text-[11px] font-label tracking-[0.14em] uppercase ${dark ? 'text-white/45' : 'text-[#101719]/45'}`}>
          {idx + 1} / {list.length}
        </span>
        <button
          type="button"
          onClick={() => setLightbox(true)}
          className={`absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition ${dark ? 'bg-black/40 text-white border-white/15 hover:bg-black/70' : 'bg-white/90 text-[#101719] border-[#101719]/10'}`}
        >
          <Maximize2 className="w-3.5 h-3.5" /> Full screen
        </button>

        {list.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition">
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {list.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto h-scroller pb-1" role="tablist" aria-label={`${productName} photos`}>
          {list.map((img, i) => (
            <button
              key={img.url}
              type="button"
              role="tab"
              aria-selected={i === idx}
              aria-label={img.alt || `Photo ${i + 1}`}
              onClick={() => setIdx(i)}
              className={`shrink-0 w-[88px] sm:w-[104px] rounded-2xl overflow-hidden border-2 transition ${i === idx ? 'border-[#F5A900]' : 'border-transparent opacity-60 hover:opacity-100'}`}
            >
              <ProductStage src={img.url} alt="" tone={tone} className="aspect-[4/3]" pad="p-[8%]" sizes="104px" />
            </button>
          ))}
        </div>
      )}

      {lightbox && <LightboxModal images={list} index={idx} onClose={() => setLightbox(false)} onNavigate={setIdx} />}
    </div>
  );
}
