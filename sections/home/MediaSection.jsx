'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Expand, Instagram, Play } from 'lucide-react';
import { useReveal } from '@/components/motion/useReveal';
import LightboxModal from '@/components/LightboxModal';
import { PHOTOS, VIDEOS } from '@/lib/media';
import { BALAJI_INSTAGRAM } from '@/lib/brand';
import Picture from '@/components/Picture';

/**
 * Photos & videos from the showroom and Tunwal's films. Replaced the "Technology &
 * innovation" rail on the home page (client, 24 Dec 2026). Videos load only when played.
 */
function VideoCard({ video, className = '' }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const portrait = video.orientation === 'portrait';

  const play = () => {
    setPlaying(true);
    // the element mounts with controls; start it on the same click
    requestAnimationFrame(() => ref.current?.play?.().catch(() => {}));
  };

  return (
    <figure className={`group relative rounded-[28px] overflow-hidden bg-black ${portrait ? 'aspect-[9/16]' : 'aspect-video'} ${className}`}>
      {playing ? (
        <video
          ref={ref}
          poster={video.poster}
          controls
          playsInline
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover bg-black"
        >
          {/* AV1 (about half the size) where supported, H.264 everywhere else */}
          {video.av1 && <source src={video.av1} type='video/webm; codecs="av01.0.05M.08, opus"' />}
          <source src={video.src} type="video/mp4" />
        </video>
      ) : (
        <button type="button" onClick={play} className="absolute inset-0 w-full h-full text-left" aria-label={`Play video: ${video.title}`}>
          <Picture src={video.poster} alt="" loading="lazy" sizes={portrait ? '(min-width: 768px) 34vw, 92vw' : '(min-width: 768px) 62vw, 92vw'} className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]" />
          <span className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/90 via-[#0A0F10]/10 to-transparent" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#F5A900] text-[#101719] flex items-center justify-center shadow-[0_12px_40px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:scale-110">
            <Play className="w-6 h-6 sm:w-7 sm:h-7 ml-1" fill="currentColor" />
          </span>
          <span className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
            <span className="block font-label text-[10px] uppercase tracking-[0.22em] text-[#F5A900] mb-1">Video</span>
            <span className="block display-wide text-lg sm:text-xl leading-tight">{video.title}</span>
            <span className="block text-xs text-white/65 mt-1">{video.caption}</span>
          </span>
        </button>
      )}
    </figure>
  );
}

export default function MediaSection({ section = {} }) {
  const root = useRef(null);
  const [lightbox, setLightbox] = useState(null);
  useReveal(root);

  const portrait = VIDEOS.find((v) => v.orientation === 'portrait');
  const landscape = VIDEOS.filter((v) => v !== portrait);

  return (
    <section ref={root} id="photos-videos" className="relative bg-[#0A0F10] text-white overflow-hidden grain py-20 sm:py-28">
      <div aria-hidden="true" className="absolute left-1/3 top-0 w-[50vw] h-[50vw] rounded-full bg-[#087B45]/[0.12] blur-[140px] pointer-events-none" />

      <div className="relative z-[2] max-w-[1400px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10 sm:mb-14">
          <div className="lg:col-span-8">
            <p data-reveal="up" className="eyebrow text-[#F5A900] mb-6">
              <span className="tri-stripe"><i /><i /><i /></span>
              {section.eyebrow || 'Photos & videos'}
            </p>
            <h2 data-split className="display-x text-[clamp(1.95rem,3.65vw,3.56rem)]">{section.heading || 'See it. Then ride it.'}</h2>
          </div>
          <div data-reveal="up" className="lg:col-span-4 space-y-5">
            <p className="text-white/65 text-[14px] leading-relaxed">
              {section.subtitle || 'A look inside our showroom and out on the road with the Tunwal range — then come in and see every model in person.'}
            </p>
            <a href={BALAJI_INSTAGRAM} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[13px] font-label font-bold text-[#F5A900] hover:gap-3 transition-all">
              <Instagram className="w-4 h-4" /> Follow us on Instagram <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {portrait && (
            <div data-reveal="up" className="md:col-span-5 lg:col-span-4">
              <VideoCard video={portrait} className="w-full max-w-[460px] mx-auto md:max-w-none" />
            </div>
          )}

          <div className="md:col-span-7 lg:col-span-8 flex flex-col gap-4 sm:gap-5">
            {landscape.map((v) => (
              <div key={v.key} data-reveal="up"><VideoCard video={v} /></div>
            ))}
            <div data-stagger className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {PHOTOS.map((p, i) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => setLightbox(i)}
                  className="group relative aspect-[4/3] rounded-[22px] overflow-hidden bg-[#121A1C] text-left"
                  aria-label={`Open photo: ${p.title}`}
                >
                  <Picture src={p.url} alt={p.alt} loading="lazy" sizes="(min-width: 1024px) 20vw, (min-width: 768px) 28vw, 46vw" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.07]" />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/85 via-transparent to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-2">
                    <span>
                      <span className="block text-[13px] font-semibold leading-tight">{p.title}</span>
                      <span className="hidden sm:block text-[11px] text-white/60 mt-0.5">{p.caption}</span>
                    </span>
                    <span className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-md hidden sm:flex items-center justify-center opacity-0 group-hover:opacity-100 transition shrink-0">
                      <Expand className="w-3.5 h-3.5" />
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div data-reveal="up" className="mt-10 flex flex-wrap items-center gap-3">
          <Link data-magnetic href="/gallery" className="btn-lime !py-3.5 !px-6">Full gallery <ArrowUpRight className="w-4 h-4" /></Link>
          <Link href="/book-test-ride" className="btn-outline-light !py-3.5 !px-6">Book a test ride</Link>
        </div>
      </div>

      {lightbox !== null && (
        <LightboxModal images={PHOTOS} index={lightbox} onClose={() => setLightbox(null)} onNavigate={setLightbox} />
      )}
    </section>
  );
}
