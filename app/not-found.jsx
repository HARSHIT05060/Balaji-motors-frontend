import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#101719] text-white flex items-center justify-center px-6">
      <div className="max-w-xl text-center">
        <p className="eyebrow text-[#F5A900] justify-center mb-4">ERROR 404</p>
        <h1 className="text-5xl md:text-7xl font-medium mb-6">Route Not Found</h1>
        <p className="text-white/70 text-lg mb-8">
          The page you are looking for may have moved or is no longer available. Explore our electric vehicles or return to the homepage.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-lime">
            Back to Home <ArrowUpRight className="w-4 h-4" />
          </Link>
          <Link href="/electric-vehicles" className="btn-outline-light">
            Explore Vehicles
          </Link>
        </div>
      </div>
    </div>
  );
}
