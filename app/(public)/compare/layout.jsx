import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Compare Tunwal Electric Vehicles',
  description: 'Compare up to four Tunwal electric scooters and three-wheelers side by side: claimed range, top speed, battery, charging time and load.',
  path: '/compare'
});

export default function CompareLayout({ children }) {
  return children;
}
