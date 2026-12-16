import LockedPage from '@/components/ui/LockedPage';

export const metadata = {
  title: 'خدمات مُلم — مغلقة حالياً | مُلم',
  description: 'هذه الصفحة مقفولة حالياً.',
  robots: { index: false, follow: false },
};

export default function ServicesPage() {
  return <LockedPage pageKey="services" />;
}
