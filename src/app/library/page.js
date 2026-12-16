import JsonLd from '../../components/JsonLd';
import LibraryClient from './LibraryClient';
import { LIBRARY_GUIDES, LIBRARY_STATS } from './libraryData';

export const metadata = {
  title: 'مكتبة مُلم | أدلة المنح والسيرة الذاتية والاختبارات',
  description:
    'مكتبة مُلم: أدلة مجانية قابلة للتحميل تغطي كل خطوة في رحلتك الدراسية — التقديم على المنح، كتابة السيرة الذاتية وخطابات التوصية، والاستعداد للتوفل والايلتس والسات وCSCA.',
  alternates: { canonical: 'https://molim.team/library' },
  openGraph: {
    title: 'مكتبة مُلم | أدلة مجانية للطلاب العرب',
    description:
      'أدلة عملية بصيغة PDF أعدّها فريق مُلم: التقديم على المنح، المنحة التركية، السيرة الذاتية، خطابات التوصية، والاختبارات الدولية.',
    url: 'https://molim.team/library',
  },
};

export default function LibraryPage() {
  const availableGuides = LIBRARY_GUIDES.filter((guide) => guide.available);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'مكتبة مُلم',
    description:
      'مجموعة أدلة مجانية بصيغة PDF للطلاب العرب حول التقديم على المنح، الكتابة الأكاديمية، والاختبارات الدولية.',
    url: 'https://molim.team/library',
    inLanguage: 'ar',
    publisher: {
      '@type': 'Organization',
      name: 'مُلم',
      url: 'https://molim.team',
    },
    numberOfItems: LIBRARY_STATS.availableCount,
    hasPart: availableGuides.map((guide) => ({
      '@type': 'DigitalDocument',
      name: guide.title,
      description: guide.description,
      url: `https://molim.team${guide.filePath}`,
      encodingFormat: 'application/pdf',
      inLanguage: 'ar',
    })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <LibraryClient />
    </>
  );
}
