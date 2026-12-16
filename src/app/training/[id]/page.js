import { notFound } from 'next/navigation';
import trainingData from '../../../../public/data/training.json';
import TrainingProgramClient from './TrainingProgramClient';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const program = (trainingData.programs || []).find((p) => p.id === id);
  if (!program) return { title: 'برنامج تدريبي غير موجود | مُلم' };
  return {
    title: `${program.title} | مُلم`,
    description: program.description || program.subtitle || 'برنامج تدريبي من منصة مُلم',
  };
}

export default async function TrainingProgramPage({ params }) {
  const { id } = await params;
  const program = (trainingData.programs || []).find((p) => p.id === id && p.active !== false);
  if (!program) notFound();
  return <TrainingProgramClient program={program} />;
}
