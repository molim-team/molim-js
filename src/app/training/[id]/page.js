import { notFound } from 'next/navigation';
import { getLiveTrainingData } from '@/lib/trainingData';
import TrainingProgramClient from './TrainingProgramClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const trainingData = await getLiveTrainingData();
  const program = (trainingData.programs || []).find((p) => p.id === id);
  if (!program) return { title: 'برنامج تدريبي غير موجود | مُلم' };
  return {
    title: `${program.title} | مُلم`,
    description: program.description || program.subtitle || 'برنامج تدريبي من منصة مُلم',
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

  return <TrainingProgramClient program={safeProgram} />;
}
