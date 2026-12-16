import { Suspense } from 'react';
import VerifyClient from './VerifyClient';

export const metadata = {
  title: 'التحقق من الشهادة | مُلم',
  description:
    'تحقق من صحة الشهادات التطوعية والتدريبية الصادرة عن منصة ومبادرة مُلم باستخدام الرقم التسلسلي للشهادة.',
  alternates: { canonical: 'https://molim.team/verify' },
};

export default function VerifyIndexPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <VerifyClient />
    </Suspense>
  );
}
