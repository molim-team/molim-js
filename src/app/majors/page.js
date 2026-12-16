import JsonLd from '../../components/JsonLd';
import MajorsClient from './MajorsClient';
import majorsDataRaw from './majors_info.json';

export default function Majors() {
  // تحويل الـ JSON إلى مصفوفة
  const majorsData = Object.entries(majorsDataRaw).map(([key, value]) => ({
    id: key,
    ...value,
  }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'دليل التخصصات | مُلم',
    description:
      'دليل شامل لأهم التخصصات الأكاديمية: المواد الأساسية، المهارات المكتسبة، الإيجابيات والسلبيات، ومستقبل سوق العمل لكل تخصص.',
    url: 'https://molim.team/majors',
    inLanguage: 'ar',
    publisher: {
      '@type': 'Organization',
      name: 'مُلم',
      url: 'https://molim.team',
    },
    numberOfItems: majorsData.length,
    hasPart: majorsData.map((major) => ({
      '@type': 'DefinedTerm',
      name: major.name,
      description: major.overview,
      url: `https://molim.team/majors?major=${major.id}`,
      inDefinedTermSet: 'https://molim.team/majors',
    })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <MajorsClient majorsData={majorsData} />
    </>
  );
}
