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
  // The catalogue moved from /vehicles to /electric-vehicles
  async redirects() {
    return [
      { source: '/vehicles', destination: '/electric-vehicles', permanent: true },
      { source: '/vehicles/:slug', destination: '/electric-vehicles/:slug', permanent: true }
    ];
  }
};

export default nextConfig;
