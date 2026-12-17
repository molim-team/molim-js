import fs from 'fs/promises';
import path from 'path';
import { notFound } from 'next/navigation';
import TrainingProgramClient from './TrainingProgramClient';

export const revalidate = 60;

async function getTrainingData() {
  try {
    const filePath = path.join(process.cwd(), 'public', 'data', 'training.json');
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return { programs: [], livestreams: [], videos: [] };
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const trainingData = await getTrainingData();
  const program = (trainingData.programs || []).find((p) => p.id === id);
  if (!program) return { title: 'برنامج تدريبي غير موجود | مُلم' };
  return {
    title: `${program.title} | مُلم`,
    description: program.description || program.subtitle || 'برنامج تدريبي من منصة مُلم',
  };
}

export default async function TrainingProgramPage({ params }) {
  const { id } = await params;
  const trainingData = await getTrainingData();
  const program = (trainingData.programs || []).find((p) => p.id === id && p.active !== false);
  if (!program) notFound();
  return <TrainingProgramClient program={program} />;
}
