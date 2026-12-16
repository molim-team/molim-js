import JsonLd from '../../components/JsonLd';
import FirstStepsClient from './FirstStepsClient';

export const metadata = {
  title: 'خطوتك الأولى — خريطة طريقك في مُلم | مُلم',
  description:
    'خريطة طريق تفاعلية تمشي معك من الصفر إلى القبول: تعرّف على مُلم، اكتشف تخصصك، تصفح المنح المفتوحة، وحمّل أدلة الاختبارات والكتابة الأكاديمية خطوة بخطوة.',
  alternates: { canonical: 'https://molim.team/first-steps' },
  openGraph: {
    title: 'خطوتك الأولى — خريطة طريقك في مُلم | مُلم',
    description:
      'مسار تفاعلي شامل للطلاب والمتطوعين يربط كل دلائل وأدوات منصة مُلم من البداية حتى التقديم.',
    url: 'https://molim.team/first-steps',
    locale: 'ar_SA',
    type: 'website',
  },
};

export default function FirstStepsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'خطوتك الأولى — خريطة طريقك في مُلم',
    description:
      'خريطة طريق تفاعلية للطلاب والمتطوعين تشرح منصة مُلم وأدلتها وأدواتها خطوة بخطوة.',
    url: 'https://molim.team/first-steps',
    inLanguage: 'ar',
    publisher: {
      '@type': 'Organization',
      name: 'مُلم',
      url: 'https://molim.team',
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <FirstStepsClient />
    </>
  );
}
