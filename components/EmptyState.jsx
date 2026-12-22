import Link from 'next/link';
import { PackageOpen } from 'lucide-react';

export default function EmptyState({ title = 'Nothing found', description = 'Try adjusting your filters or check back soon.', ctaText = '', ctaUrl = '', onCta }) {
  return (
    <div className="rounded-[28px] border border-dashed border-[#101719]/20 bg-white/60 p-12 text-center max-w-xl mx-auto">
      <div className="w-14 h-14 rounded-2xl bg-[#101719]/[0.06] text-[#087B45] flex items-center justify-center mx-auto mb-4">
        <PackageOpen className="w-7 h-7" />
      </div>
      <h3 className="display-wide text-xl mb-2">{title}</h3>
      <p className="text-sm text-[#5E6466] mb-6">{description}</p>
      {ctaText && onCta && (
        <button type="button" onClick={onCta} className="btn-forest">{ctaText}</button>
      )}
      {ctaText && !onCta && ctaUrl && (
        <Link href={ctaUrl} className="btn-forest">{ctaText}</Link>
      )}
    </div>
  );
}
