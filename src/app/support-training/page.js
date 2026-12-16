import LockedPage from '@/components/ui/LockedPage';

export const metadata = {
  title: 'تدريب فريق الدعم — مغلق حالياً | مُلم',
  description: 'هذه الصفحة مقفولة حالياً.',
  robots: { index: false, follow: false },
};

export default function SupportTrainingPage() {
  return <LockedPage pageKey="support-training" />;
}
