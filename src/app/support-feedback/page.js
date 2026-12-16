import LockedPage from '@/components/ui/LockedPage';

export const metadata = {
  title: 'تقييم الدعم — مغلق حالياً | مُلم',
  description: 'هذه الصفحة مقفولة حالياً.',
  robots: { index: false, follow: false },
};

export default function SupportFeedbackPage() {
  return <LockedPage pageKey="support-feedback" />;
}
