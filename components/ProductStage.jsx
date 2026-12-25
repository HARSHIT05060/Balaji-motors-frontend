import { isCutout } from '@/utils/product';
import Picture from '@/components/Picture';

/**
 * Balaji's own presentation for manufacturer studio cut-outs: the vehicle stands on a
 * lit floor in the brand palette. Ordinary photographs fill the frame instead.
 *
 * tone: 'dark' (default) | 'light'
 */
export default function ProductStage({ src, alt = '', tone = 'dark', className = '', imgClassName = '', priority = false, children, pad = 'p-[7%]', sizes = '(min-width: 1024px) 40vw, 92vw' }) {
  const cut = isCutout(src);
  const dark = tone === 'dark';
  return (
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} overflow-hidden isolate ${dark ? 'bg-[#0C1214]' : 'bg-[#ECE8DE]'} ${className}`}>
      {cut && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background: dark
                ? 'radial-gradient(70% 60% at 50% 38%, rgba(255,255,255,0.10), transparent 70%), radial-gradient(60% 40% at 50% 100%, rgba(8,123,69,0.22), transparent 70%)'
                : 'radial-gradient(70% 60% at 50% 38%, rgba(255,255,255,0.95), transparent 70%), radial-gradient(60% 40% at 50% 100%, rgba(16,23,25,0.08), transparent 70%)'
            }}
          />
          {/* floor line and contact shadow */}
          <div aria-hidden="true" className={`absolute inset-x-[8%] bottom-[13%] h-px ${dark ? 'bg-gradient-to-r from-transparent via-white/15 to-transparent' : 'bg-gradient-to-r from-transparent via-[#101719]/12 to-transparent'}`} />
          <div aria-hidden="true" className={`absolute left-1/2 -translate-x-1/2 bottom-[10.5%] w-[62%] h-[7%] rounded-[50%] blur-xl ${dark ? 'bg-black/70' : 'bg-[#101719]/25'}`} />
        </>
      )}
      {src && (
        <Picture
          src={src}
          alt={alt}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          className={
            cut
              ? `absolute inset-0 w-full h-full object-contain object-bottom ${pad} ${/(^|\s)pb-/.test(pad) ? '' : 'pb-[11%]'} drop-shadow-[0_18px_30px_rgba(0,0,0,0.35)] ${imgClassName}`
              : `absolute inset-0 w-full h-full object-cover ${imgClassName}`
          }
        />
      )}
      {children}
    </div>
  );
}
