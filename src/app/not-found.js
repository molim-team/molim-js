import LockedPage from '@/components/ui/LockedPage';

export const metadata = {
  title: '404 — الصفحة غير موجودة | مُلم',
  description: 'هذه الصفحة غير موجودة أو تم إلغاؤها.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <LockedPage pageKey="not-found" />;
}
