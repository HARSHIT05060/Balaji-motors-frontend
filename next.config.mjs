/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true
  },
  eslint: {
    ignoreDuringBuilds: true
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
