import { NextResponse } from 'next/server';

// Admin screens removed from the simplified panel. Their data is still used by the
// website; they are managed by the developers, so the screens redirect to the dashboard.
const HIDDEN = ['homepage-sections', 'features', 'testimonials', 'gallery', 'faqs', 'blogs', 'pages', 'navigation', 'media', 'seo', 'settings', 'users', 'activity-logs'];
const RX = new RegExp(`^/admin/(${HIDDEN.join('|')})(/|$)`);

export function middleware(request) {
  if (RX.test(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: '/admin/:path*' };
