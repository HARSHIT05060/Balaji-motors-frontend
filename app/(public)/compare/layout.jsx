import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Compare Tunwal Electric Vehicles',
  description: 'Compare up to four Tunwal electric scooters, three-wheelers and utility EVs side by side: ex-showroom price, claimed range, battery, charging time and load.',
  path: '/compare'
});

export default function CompareLayout({ children }) {
  return children;
}
