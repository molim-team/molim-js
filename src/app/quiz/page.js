import JsonLd from '../../components/JsonLd';
import QuizClient from './QuizClient';
import { QUESTIONS_DATA } from './quiz-data';

export const metadata = {
  title: 'اختبار اكتشف تخصصك | مُلم',
  description:
    'اختبار قصير من ١٢ سؤالاً يساعدك تعرف أقرب التخصصات الجامعية لطريقة تفكيرك واهتماماتك، مع روابط لأدلة التخصصات وأدلة التقديم على المنح.',
  alternates: { canonical: 'https://molim.team/quiz' },
  openGraph: {
    title: 'اختبار اكتشف تخصصك | مُلم',
    description:
      'جاوب على ١٢ موقفاً قصيراً، واكتشف التخصصات الأقرب لشخصيتك وطريقة تفكيرك، ثم افتح دليل التخصص وأدلة التقديم على المنح.',
    url: 'https://molim.team/quiz',
    locale: 'ar_SA',
    type: 'website',
  },
};

export default function QuizPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'اختبار اكتشف تخصصك | مُلم',
    description:
      'اختبار قصير يساعد الطلاب على اكتشاف التخصصات الجامعية الأقرب لميولهم وطريقة تفكيرهم.',
    url: 'https://molim.team/quiz',
    inLanguage: 'ar',
    publisher: {
      '@type': 'Organization',
      name: 'مُلم',
      url: 'https://molim.team',
    },
    mainEntity: {
      '@type': 'Quiz',
      name: 'اختبار اكتشف تخصصك',
      description:
        '١٢ سؤالاً قصيراً عن المواقف والاهتمامات وبيئة العمل، تُستخدم لترتيب التخصصات الأقرب للطالب.',
      educationalLevel: 'secondary',
      numberOfQuestions: QUESTIONS_DATA.length,
      inLanguage: 'ar',
      about: 'اختيار التخصص الجامعي',
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <QuizClient />
    </>
  );
}
