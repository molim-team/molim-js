import JsonLd from '../../components/JsonLd';
import FaqClient from './FaqClient';
import { FAQ_ITEMS } from './faqData';

export const metadata = {
  title: 'الأسئلة الشائعة | مُلم',
  description:
    'إجابات واضحة وشاملة لأكثر الأسئلة شيوعاً حول المنح الدراسية، شروط التقديم، خطاب النية، التمويل، ومنصة مُلم التطوعية.',
  alternates: { canonical: 'https://molim.team/faq' },
  openGraph: {
    title: 'الأسئلة الشائعة | مُلم',
    description:
      'إجابات واضحة وشاملة لأكثر الأسئلة شيوعاً حول المنح الدراسية، شروط التقديم، خطاب النية، التمويل، ومنصة مُلم التطوعية.',
    url: 'https://molim.team/faq',
    locale: 'ar_SA',
    type: 'website',
  },
};

export default function FaqPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    name: 'الأسئلة الشائعة | مُلم',
    description:
      'إجابات واضحة وشاملة لأكثر الأسئلة شيوعاً حول المنح الدراسية، شروط التقديم، خطاب النية، التمويل، ومنصة مُلم التطوعية.',
    url: 'https://molim.team/faq',
    inLanguage: 'ar',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <FaqClient />
    </>
  );
}
