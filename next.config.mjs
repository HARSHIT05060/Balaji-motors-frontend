/** @type {import('next').NextConfig} */
const nextConfig = {
  // lets a production build sit beside the dev server (NEXT_DIST_DIR=.next-prod)
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    unoptimized: true
  },
  eslint: {
    ignoreDuringBuilds: true
  },
  // Files uploaded in Admin are stored on the API server; serve them from the site's own
  // domain so the stored /uploads/... URLs work on any host.
  async rewrites() {
    const api = (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000/api').replace(/\/api\/?$/, '');
    return [{ source: '/uploads/:path*', destination: `${api}/uploads/:path*` }];
  },
  // Images and videos keep their file names when replaced, so they are cached for a week
  // (and refreshed in the background) rather than forever.
  async headers() {
    const cache = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }];
    return [
      { source: '/_img/:path*', headers: cache },
      { source: '/assets/:path*', headers: cache },
      { source: '/images/:path*', headers: cache }
    ];
  },
  // The catalogue moved from /vehicles to /electric-vehicles
  async redirects() {
    return [
      { source: '/vehicles', destination: '/electric-vehicles', permanent: true },
      { source: '/vehicles/:slug', destination: '/electric-vehicles/:slug', permanent: true }
    ];
  }
};

export default nextConfig;
