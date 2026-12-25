import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { ArrowUpRight } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import { formatDate } from '@/utils/format';
import PageHero from '@/components/PageHero';
import Picture from '@/components/Picture';

export const metadata = {
  ...pageMeta({
    title: "EV Guides & Articles",
    description: "Practical guides on electric scooters: range, charging at home, batteries, licence rules for low-speed EVs and running costs.",
    path: '/blog'
  })
};

export default async function BlogListPage() {
  let blogs = [];
  try {
    const res = await publicApi.getBlogs({ limit: 24 });
    blogs = res.data?.blogs || [];
  } catch (_) {}

  return (
    <div className="min-h-screen bg-[#F4F1E9]">
      <PageHero eyebrow="From our journal" title="EV insights & guides" subtitle="Plain-language guides on choosing, charging and looking after an electric vehicle." crumbs={[{ label: 'Journal' }]} />
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {blogs.map((b) => (
            <Link key={b._id} href={`/blog/${b.slug}`} className="group rounded-[26px] bg-white border border-[#101719]/10 overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col">
              <div className="aspect-[16/10] bg-[#101719] overflow-hidden">
                <Picture sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 92vw" src={b.featuredImage?.url || '/assets/lifestyle/tunwal-rider-forest-road.webp'} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-label uppercase tracking-wider text-[#087B45] mb-2">
                    {b.category?.name || 'EV Guide'} · {b.readTime || '4 min read'}
                  </div>
                  <h2 className="font-semibold text-lg text-[#101719] mb-2 leading-snug">{b.title}</h2>
                  <p className="text-sm text-[#5C6661] line-clamp-3">{b.excerpt}</p>
                </div>
                <div className="flex items-center justify-between pt-5 mt-4 border-t border-[#101719]/10 text-xs text-[#5C6661]">
                  <span>{formatDate(b.publishedAt || b.createdAt)}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#101719]">Read <ArrowUpRight className="w-3.5 h-3.5" /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
