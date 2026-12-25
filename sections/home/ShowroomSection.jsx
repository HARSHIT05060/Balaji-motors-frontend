'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Expand, MapPin } from 'lucide-react';
import { useReveal } from '@/components/motion/useReveal';
import LightboxModal from '@/components/LightboxModal';
import { getYoutubeEmbedUrl } from '@/utils/format';
import { isCutout, mainImage } from '@/utils/product';
import Picture from '@/components/Picture';

// Showroom floor line-up: centre model largest, the rest stepping back to each side.
const SLOTS = [
  { left: '30%', w: '40%', z: 5, s: 1 },
  { left: '8%', w: '32%', z: 4, s: 0.86 },
  { left: '60%', w: '32%', z: 4, s: 0.86 },
  { left: '-6%', w: '26%', z: 3, s: 0.72 },
  { left: '80%', w: '26%', z: 3, s: 0.72 }
];

export default function ShowroomSection({ section = {}, gallery = [], settings = {}, vehicles = [] }) {
  const root = useRef(null);
  const strip = useRef(null);
  const [lightbox, setLightbox] = useState(null);
  useReveal(root, [gallery.length]);

  const items = gallery.filter((g) => g.image?.url);
  const lightboxItems = items.map((g) => ({ url: g.image.url, title: g.title, caption: g.caption, alt: g.image.alt }));
  const video = section.videoUrl ? getYoutubeEmbedUrl(section.videoUrl) : '';

  // drag-to-scroll for mouse users (touch scrolls natively)
  const drag = useRef(null);
  const onDown = (e) => {
    if (e.pointerType !== 'mouse') return;
    drag.current = { x: e.clientX, left: strip.current.scrollLeft, moved: false };
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 4) drag.current.moved = true;
    strip.current.scrollLeft = drag.current.left - dx;
  };
  const onUp = () => { setTimeout(() => { drag.current = null; }, 0); };

  return (
    <section ref={root} id="showroom" className="relative z-10 -mt-10 rounded-t-[40px] sm:rounded-t-[64px] bg-[#F4F1E9] text-[#101719] pt-20 sm:pt-28 pb-20 sm:pb-28 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <div className="lg:col-span-8">
            <p data-reveal="up" className="eyebrow text-[#087B45] mb-5">{section.eyebrow || 'Showroom experience'}</p>
            <h2 data-split className="display-x text-[clamp(1.95rem,4.44vw,4.02rem)]">{section.heading || 'Experience Balaji EV.'}</h2>
          </div>
          <div data-reveal="up" className="lg:col-span-4 space-y-5">
            <p className="text-[14px] text-[#5E6466] leading-relaxed">
              {section.subtitle || 'See every model in person, compare them side by side and take a test ride with an advisor who knows each one.'}
            </p>
            {settings.address && (
              <p className="flex items-start gap-2.5 text-sm text-[#101719]/80">
                <MapPin className="w-4 h-4 mt-0.5 text-[#D71920] shrink-0" /> {settings.address}
              </p>
            )}
          </div>
        </div>

        {/* immersive circular reveal */}
        <div data-reveal="circle" className="relative h-[56vh] sm:h-[78vh] max-h-[820px] rounded-[32px] overflow-hidden bg-[#101719]">
          {video ? (
            <iframe src={video} title="Showroom video tour" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute inset-0 w-full h-full" />
          ) : (
            <>
              {section.image?.url ? (
                <Picture src={section.image.url} alt={section.image.alt || 'Inside the Balaji EV Motors showroom'} loading="lazy" sizes="(min-width: 1400px) 1340px, 96vw" className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                // Until showroom photographs are added in Admin, the range itself is staged.
                <div aria-label="The Tunwal range" role="img" className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_45%,#1D2B28_0%,#0C1315_55%,#070B0C_100%)]">
                  <div className="absolute inset-x-0 bottom-0 h-[46%] sm:h-[30%] bg-gradient-to-b from-[#0B1113] to-[#070B0C]" />
                  <div className="absolute inset-x-0 bottom-[46%] sm:bottom-[30%] h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                  <div className="absolute inset-x-[4%] top-[8%] bottom-[47%] sm:top-[14%] sm:bottom-[22%]">
                    {vehicles.filter((v) => mainImage(v)).slice(0, 5).map((v, i) => {
                      const slot = SLOTS[[0, 1, 2, 3, 4][i]];
                      return (
                        <Picture
                          key={v.slug}
                          src={mainImage(v)}
                          alt=""
                          loading="lazy"
                          sizes="(min-width: 768px) 32vw, 42vw"
                          className={`absolute bottom-0 h-full object-contain object-bottom drop-shadow-[0_24px_30px_rgba(0,0,0,0.6)] ${i > 2 ? 'hidden md:block' : ''}`}
                          style={{ left: slot.left, width: slot.w, zIndex: slot.z, height: `${slot.s * 100}%`, filter: i ? `brightness(${slot.s})` : undefined }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/85 via-transparent to-transparent" />
              <div className="absolute left-0 right-0 bottom-0 p-6 sm:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5 text-white">
                <p className="display-wide text-2xl sm:text-4xl max-w-xl leading-tight">Touch, compare and ride — before you decide.</p>
                <Link data-magnetic href={section.ctaUrl || '/book-test-ride'} className="btn-lime self-start sm:self-auto !py-3.5 !px-6">
                  {section.ctaText || 'Book Your Visit'} <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {/* gallery strip */}
      {items.length > 0 && (
        <div className="mt-6 sm:mt-8">
          <div
            ref={strip}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
            data-stagger
            className="flex gap-4 sm:gap-5 overflow-x-auto h-scroller px-5 sm:px-8 lg:px-[max(2rem,calc((100vw_-_1400px)/2_+_2rem))] cursor-grab active:cursor-grabbing select-none"
          >
            {items.map((g, i) => (
              <button
                key={g._id || i}
                type="button"
                onClick={() => { if (!drag.current?.moved) setLightbox(i); }}
                className="group relative shrink-0 w-[72vw] sm:w-[40vw] lg:w-[26vw] aspect-[4/5] rounded-[24px] overflow-hidden bg-[#101719] text-left"
                aria-label={`Open ${g.title || 'gallery image'}`}
              >
                {isCutout(g.image.url) ? (
                  <>
                    <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_40%,#FBF9F4_0%,#E4DED0_100%)]" />
                    <Picture src={g.image.url} alt={g.image.alt || g.title || ''} loading="lazy" draggable="false" sizes="(min-width: 1024px) 22vw, (min-width: 640px) 34vw, 62vw" className="absolute inset-x-[8%] top-[8%] bottom-[30%] w-[84%] h-[62%] object-contain object-bottom transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/90 via-[#0A0F10]/10 via-35% to-transparent to-50%" />
                  </>
                ) : (
                  <>
                    <Picture src={g.image.url} alt={g.image.alt || g.title || ''} loading="lazy" draggable="false" sizes="(min-width: 1024px) 26vw, (min-width: 640px) 40vw, 72vw" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.07]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F10]/85 via-transparent to-transparent" />
                  </>
                )}
                <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3 text-white">
                  <div>
                    <p className="font-label text-[10px] uppercase tracking-[0.22em] text-[#F5A900] mb-1">{({ vehicle_displays: 'Models', details: 'Up close', on_the_road: 'On the road' })[g.category] || String(g.category || 'showroom').replace(/_/g, ' ')}</p>
                    <p className="text-sm font-semibold">{g.title}</p>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <Expand className="w-4 h-4" />
                  </span>
                </div>
              </button>
            ))}
            <Link href="/gallery" className="shrink-0 w-[60vw] sm:w-[30vw] lg:w-[18vw] aspect-[4/5] rounded-[24px] border border-[#101719]/15 flex flex-col items-center justify-center gap-4 text-center hover:bg-[#101719] hover:text-white transition-colors duration-500 group">
              <span className="w-14 h-14 rounded-full bg-[#F5A900] text-[#101719] flex items-center justify-center group-hover:rotate-45 transition-transform duration-500">
                <ArrowUpRight className="w-6 h-6" />
              </span>
              <span className="display-wide text-xl">Full gallery</span>
            </Link>
            <div aria-hidden="true" className="shrink-0 w-1" />
          </div>
        </div>
      )}

      {lightbox !== null && (
        <LightboxModal images={lightboxItems} index={lightbox} onClose={() => setLightbox(null)} onNavigate={setLightbox} />
      )}
    </section>
  );
}
