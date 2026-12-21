import { notFound } from 'next/navigation';
import { getLiveTrainingData } from '@/lib/trainingData';
import JsonLd from '@/components/JsonLd';
import TrainingProgramClient from './TrainingProgramClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const trainingData = await getLiveTrainingData();
  const program = (trainingData.programs || []).find((p) => p.id === id);
  if (!program) return { title: 'برنامج تدريبي غير موجود | مُلم' };

  const title = `${program.title} | البرامج التدريبية | مُلم`;
  const description =
    program.description ||
    program.subtitle ||
    `برنامج ${program.title} التدريبي المجاني من منصة مُلم لتأهيل الطلاب العرب للمنح الدراسية.`;
  const canonicalUrl = `https://molim.team/training/${id}`;

  return {
    title,
    description,
    keywords: [program.title, 'ملمون', 'مُلمُّون', 'مُلم', 'برنامج تدريبي', 'منح دراسية'],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      locale: 'ar_SA',
      type: 'website',
      ...(program.coverImage ? { images: [{ url: program.coverImage, alt: program.title }] } : {}),
    },
  };
}

export default async function TrainingProgramPage({ params }) {
  const { id } = await params;
  const trainingData = await getLiveTrainingData();
  const program = (trainingData.programs || []).find((p) => p.id === id && p.active !== false);
  if (!program) notFound();

  // Strip secret attendanceCode before sending to client so nobody can inspect it in DevTools
  const safeProgram = {
    ...program,
    items: (program.items || []).map((item) => {
      const { attendanceCode, ...rest } = item || {};
      return {
        ...rest,
        hasAttendanceCode: Boolean(attendanceCode && String(attendanceCode).trim()),
      };
    }),
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: program.title,
    alternateName: id === 'molimoon' ? 'ملمون' : undefined,
    description: program.description || program.subtitle || 'برنامج تدريبي من منصة مُلم',
    url: `https://molim.team/training/${id}`,
    inLanguage: 'ar',
    isAccessibleForFree: true,
    provider: {
      '@type': 'Organization',
      name: 'مُلم',
      url: 'https://molim.team',
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <TrainingProgramClient program={safeProgram} />
    </>
  );
}
