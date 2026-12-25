'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { isCutout } from '@/utils/product';
import Picture from '@/components/Picture';

export default function LightboxModal({ images = [], index = 0, onClose, onNavigate }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && images.length > 1) onNavigate((index + 1) % images.length);
      if (e.key === 'ArrowLeft' && images.length > 1) onNavigate((index - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [images.length, index, onClose, onNavigate]);

  const touch = useRef(null);
  const current = images[index];
  if (!current) return null;
  const cut = isCutout(current.url);
  const go = (d) => images.length > 1 && onNavigate((index + d + images.length) % images.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title || 'Image preview'}
      className="fixed inset-0 z-[110] bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
      }}
    >
      <button
        onClick={onClose}
        className="absolute z-10 top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
        aria-label="Close lightbox"
      >
        <X className="w-5 h-5" />
      </button>

      {images.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); onNavigate((index - 1 + images.length) % images.length); }}
            className="absolute z-10 left-2 sm:left-6 bottom-6 sm:bottom-auto w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onNavigate((index + 1) % images.length); }}
            className="absolute z-10 right-2 sm:right-6 bottom-6 sm:bottom-auto w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
            aria-label="Next image"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      <div className="max-w-5xl w-full text-center" onClick={(e) => e.stopPropagation()}>
        {cut ? (
          <div className="inline-flex max-w-full rounded-2xl sm:rounded-3xl bg-[radial-gradient(80%_70%_at_50%_42%,#FBF9F4_0%,#E9E4D8_100%)] p-5 sm:p-10 shadow-2xl">
            <Picture src={current.url} alt={current.alt || current.title || 'Preview'} className="max-h-[62vh] sm:max-h-[70vh] w-auto max-w-full mx-auto object-contain" />
          </div>
        ) : (
          <Picture
            src={current.url}
            alt={current.alt || current.title || 'Preview'}
            className="max-h-[72vh] sm:max-h-[80vh] w-auto max-w-full mx-auto rounded-2xl object-contain shadow-2xl"
          />
        )}
        {(current.title || current.alt || current.caption) && (
          <div className="mt-4 text-white/85">
            {current.title && <p className="font-serif-display text-xl">{current.title}</p>}
            {(current.caption || current.alt) && <p className="text-sm text-white/60 mt-1">{current.caption || current.alt}</p>}
            <p className="text-xs text-white/40 mt-2">{index + 1} / {images.length}</p>
            {current.href && (
              <Link href={current.href} className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-[#F5A900] hover:underline">
                View this model <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
