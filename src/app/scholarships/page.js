import { Suspense } from 'react';
import ScholarshipsClient from './ScholarshipsClient';
import JsonLd from '@/components/JsonLd';
import fs from 'fs/promises';
import path from 'path';

export const metadata = {
  title: 'مُلم | جميع المنح الدراسية المفتوحة',
  description:
    'استكشف جميع المنح الدراسية على منصة مُلم — فلتر المنح حسب الدولة، الدرجة العلمية (بكالوريوس، ماجستير، دكتوراه)، التمويل وآخر موعد للتقديم.',
  alternates: { canonical: 'https://molim.team/scholarships' },
  openGraph: {
    title: 'مُلم | جميع المنح الدراسية',
    description: 'منح دراسية مشروحة بالعربية، مع فلاتر حسب الوجهة والدرجة العلمية وآخر موعد.',
    url: 'https://molim.team/scholarships',
  },
};

export default async function ScholarshipsPage() {
  const filePath = path.join(process.cwd(), 'public', 'scholarships.json');
  const fileContent = await fs.readFile(filePath, 'utf-8');
  const scholarships = JSON.parse(fileContent);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "المنح الدراسية",
    "url": "https://molim.team/scholarships",
    "description": "قائمة المنح الدراسية المتاحة للطلاب العرب",
    "inLanguage": "ar",
    "publisher": {
      "@type": "Organization",
      "name": "مُلم",
      "url": "https://molim.team"
    }
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Suspense fallback={<ScholarshipsFallback />}>
        <ScholarshipsClient scholarships={scholarships} />
      </Suspense>
    </>
  );
}

// شاشة انتظار خفيفة بنفس هوية الصفحة (تظهر فقط لحظة تحميل باراميترات الرابط)
function ScholarshipsFallback() {
  return (
    <div className="sch-page">
      <section className="sch-hero">
        <div className="sch-hero__inner">
          <span className="sch-hero__eyebrow">
            <span className="sch-hero__dot" aria-hidden="true" />
            <span>جاري تحميل المنح...</span>
          </span>
          <div className="sch-skeleton sch-skeleton--title" />
          <div className="sch-skeleton sch-skeleton--search" />
        </div>
      </section>
      <div className="sch-container">
        <div className="sch-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="sch-skeleton sch-skeleton--card" />
          ))}
        </div>
      </div>
    </div>
  );
}
