import { publicApi } from '@/services/publicApi';
import { SiteProvider } from '@/context/SiteContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ComparisonTray from '@/components/ComparisonTray';
import DealerPopup from '@/components/dealer/DealerPopup';
import MotionShell from '@/components/motion/MotionShell';
import JsonLd from '@/components/JsonLd';
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo';


export default async function PublicLayout({ children }) {
  let siteData = { settings: {}, menus: [], categories: [] };
  try {
    const res = await publicApi.getSettings();
    if (res?.data) siteData = res.data;
  } catch (_) {
    // Graceful fallback if backend is temporarily unreachable during build
  }

  return (
    <SiteProvider value={siteData}>
      <JsonLd data={[organizationJsonLd(siteData.settings), websiteJsonLd()]} />
      <span id="top" className="absolute top-0" aria-hidden="true" />
      <MotionShell />
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <ComparisonTray />
      <DealerPopup />
    </SiteProvider>
  );
}
