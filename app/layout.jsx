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

export const metadata = {
  title: {
    default: 'Balaji EV Motors | Electric Mobility Dealership',
    template: '%s | Balaji EV Motors'
  },
  description: 'Explore electric scooters, electric bikes, three-wheelers, batteries, EV accessories, and servicing at Balaji EV Motors.',
  openGraph: {
    title: 'Balaji EV Motors',
    description: 'The future moves electric. Premium electric mobility dealership.',
    type: 'website'
  }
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
