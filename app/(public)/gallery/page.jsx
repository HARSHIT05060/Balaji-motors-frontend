import { publicApi } from '@/services/publicApi';
import GallerySection from '@/sections/GallerySection';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Gallery',
  description: 'Photos of every Tunwal E-Motors electric scooter, three-wheeler and utility EV sold at Balaji EV Motors — every angle, details up close and out on the road.'
};

export default async function GalleryPage() {
  let gallery = [];
  try {
    const res = await publicApi.getGallery();
    gallery = res.data || [];
  } catch (_) {}

  return (
    <div className="bg-[#101719] min-h-screen pt-16">
      <GallerySection section={{ eyebrow: 'Tunwal range · Photography', heading: 'Gallery' }} gallery={gallery} />
    </div>
  );
}
