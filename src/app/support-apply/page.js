import LockedPage from '@/components/ui/LockedPage';

export const metadata = {
  title: 'التقديم لفريق الدعم — مغلق حالياً | مُلم',
  description: 'هذه الصفحة مقفولة حالياً.',
  robots: { index: false, follow: false },
};

export default function SupportApplyPage() {
  return <LockedPage pageKey="support-apply" />;
}
