import { notFound } from 'next/navigation';
import fs from 'fs/promises';
import path from 'path';

import { getIsOpen } from '@/lib/scholarshipUtils';
import JsonLd from '@/components/JsonLd';
import ScholarshipDetailsClient from './ScholarshipDetailsClient';

async function getAllScholarships() {
  const filePath = path.join(process.cwd(), 'public', 'scholarships.json');
  const fileContent = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(fileContent);
}

export async function generateStaticParams() {
  const scholarships = await getAllScholarships();
  return scholarships.map((item) => ({
    id: String(item.id),
  }));
}

async function getScholarship(id) {
  const scholarships = await getAllScholarships();
  return scholarships.find((item) => String(item.id) === String(id)) || null;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const scholarship = await getScholarship(id);

  if (!scholarship) {
    return {
      title: 'منحة غير موجودة | مُلم',
    };
  }

  return {
    title: `${scholarship.name} | مُلم`,
    description:
      scholarship.description ||
      `قدم الآن على منحة ${scholarship.name} في ${scholarship.country}. آخر موعد للتقديم: ${scholarship.deadline}`,
    openGraph: {
      title: `${scholarship.name} | مُلم`,
      description:
        scholarship.description ||
        `قدم الآن على منحة ${scholarship.name} في ${scholarship.country}. آخر موعد للتقديم: ${scholarship.deadline}`,
      images: [
        {
          url: scholarship.flag || '/og-default.png',
          width: 800,
          height: 600,
          alt: `منحة ${scholarship.name}`,
        },
      ],
    },
    alternates: {
      canonical: `https://molim.team/scholarship/${id}`,
    },
  };
}

export default async function ScholarshipDetails({ params }) {
  const { id } = await params;
  const scholarships = await getAllScholarships();
  const s = scholarships.find((item) => String(item.id) === String(id));

  if (!s) notFound();

  const others = scholarships.filter((item) => String(item.id) !== String(id));
  const sameCountry = others.filter((item) => item.country && item.country === s.country);
  const openOthers = others.filter((item) => getIsOpen(item) && item.country !== s.country);
  const fallbackOthers = others.filter((item) => !getIsOpen(item) && item.country !== s.country);
  const related = [...sameCountry, ...openOthers, ...fallbackOthers].slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOccupationalProgram',
    name: s.name,
    url: `https://molim.team/scholarship/${id}`,
    description:
      s.description ||
      `قدم الآن على منحة ${s.name} في ${s.country}. آخر موعد للتقديم: ${s.deadline}`,
    provider: {
      '@type': 'Organization',
      name: s.provider || s.university || s.name,
      address: {
        '@type': 'PostalAddress',
        addressCountry: s.country,
      },
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <ScholarshipDetailsClient scholarship={s} related={related} />
    </>
  );
}
