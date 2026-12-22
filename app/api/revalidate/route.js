import { timingSafeEqual } from 'crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { CMS_TAG } from '@/services/publicApi';

// Called by the API after every successful change in Admin (backend utils/revalidate.js).
// Clears the cached content so the next visitor sees the change.
const same = (a = '', b = '') => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !same(request.headers.get('x-revalidate-secret') || '', secret)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  revalidateTag(CMS_TAG);
  revalidatePath('/', 'layout');
  return Response.json({ ok: true, at: Date.now() });
}
