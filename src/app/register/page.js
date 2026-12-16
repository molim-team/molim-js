import { notFound } from 'next/navigation';

export const metadata = {
  title: '404 — الصفحة غير موجودة | مُلم',
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  notFound();
}
