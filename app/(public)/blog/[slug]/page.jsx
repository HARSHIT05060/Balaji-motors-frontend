import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { publicApi } from '@/services/publicApi';
import { formatDate } from '@/utils/format';
import Picture from '@/components/Picture';


export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  let data = null;
  try {
    const res = await publicApi.getBlogBySlug(slug);
    data = res.data;
  } catch (_) {
    notFound();
  }
  const blog = data?.blog;
  if (!blog) notFound();

  return (
    <article className="min-h-screen bg-[#F4F1E9]">
      <section className="bg-[#101719] text-white pt-[calc(8rem+var(--bev-bar))] pb-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Link href="/blog" className="inline-flex items-center gap-2 text-xs text-[#F5A900] mb-6 hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Journal
          </Link>
          <p className="eyebrow text-white/60 mb-3">{blog.category?.name || 'EV Journal'} · {blog.readTime}</p>
          <h1 className="font-serif-display text-[clamp(1.8rem,3.6vw,3rem)] font-semibold leading-tight mb-4">{blog.title}</h1>
          <p className="text-sm text-white/70">By {blog.authorName} · {formatDate(blog.publishedAt || blog.createdAt)}</p>
        </div>
      </section>
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12">
        {blog.featuredImage?.url && (
          <div className="rounded-[28px] overflow-hidden mb-10 aspect-[16/9] bg-[#101719] shadow-lg">
            <Picture src={blog.featuredImage.url} alt={blog.title} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="rounded-[28px] bg-white border border-[#101719]/10 p-7 sm:p-12 text-[#2E3934] text-base leading-relaxed whitespace-pre-line">
          {blog.content}
        </div>
      </div>
    </article>
  );
}
