import { Archivo, Manrope } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/context/ToastContext';
import { CompareProvider } from '@/context/CompareContext';

// Display face: Archivo variable with the width axis — expanded cuts give the
// automotive, engineered feel for headlines; normal width for everyday headings.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap'
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap'
});

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
const DESCRIPTION = 'Official distributor of Tunwal E-Motors Limited for South Gujarat: Tunwal electric scooters and three-wheelers in Surat, with spare parts, test rides and after-sales service.';

export const metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: 'Balaji EV Motors | Official Tunwal E-Motors Distributor, South Gujarat',
    template: '%s | Balaji EV Motors'
  },
  description: DESCRIPTION,
  applicationName: 'Balaji EV Motors',
  category: 'automotive',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Balaji EV Motors',
    locale: 'en_IN',
    url: '/',
    title: 'Balaji EV Motors | Official Tunwal E-Motors Distributor, South Gujarat',
    description: DESCRIPTION,
    images: [{ url: '/assets/banners/tunwal-range-desktop.webp', width: 2400, height: 1200, alt: 'The Tunwal electric scooter range at Balaji EV Motors' }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Balaji EV Motors | Official Tunwal E-Motors Distributor, South Gujarat',
    description: DESCRIPTION,
    images: ['/assets/banners/tunwal-range-desktop.webp']
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 }
  },
  icons: { icon: '/images/brand/emblem.png', apple: '/images/brand/emblem.png' }
};

export const viewport = {
  themeColor: '#101719'
};

// Runs before first paint. Marks the document so CSS can (a) hide the intro
// loader for reduced-motion users and (b) pre-hide hero elements
// only when motion is allowed and JS is running. Fails open: no JS = no hiding.
// The intro itself plays on every full page load of the homepage (see IntroLoader).
const bootScript = `(function(){try{var d=document.documentElement;var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;d.setAttribute('data-js','');if(!rm)d.setAttribute('data-motion','');if(rm)d.setAttribute('data-intro','seen');}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${archivo.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="antialiased min-h-screen bg-[#F4F1E9] text-[#101719]">
        <ToastProvider>
          <CompareProvider>{children}</CompareProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
