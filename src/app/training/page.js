import fs from 'fs/promises';
import path from 'path';
import { fetchChannelYouTubeContent, getYouTubeThumbnail } from '@/lib/youtube';
import TrainingClient from './TrainingClient';

export const revalidate = 1800; // تحديث تلقائي كل 30 دقيقة لجلب أحدث بثوث وفيديوهات يوتيوب

export const metadata = {
  title: 'البرامج التدريبية والبثوث | مُلم',
  description:
    'قوائم تشغيل البرامج التدريبية، البثوث المباشرة والمسجّلة، وشروحات اليوتيوب الطويلة من منصة مُلم.',
  alternates: { canonical: 'https://molim.team/training' },
};

function mergeUniqueByUrlOrId(primary = [], secondary = []) {
  const seen = new Set();
  const merged = [];

  for (const item of [...primary, ...secondary]) {
    if (!item || !item.url) continue;
    const key = item.id || item.url;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({
      ...item,
      thumbnail: item.thumbnail || getYouTubeThumbnail(item.url) || '',
    });
  }

  return merged;
}

export default async function TrainingPage() {
  let trainingData = { programs: [], livestreams: [], videos: [] };
  try {
    const filePath = path.join(process.cwd(), 'public', 'data', 'training.json');
    const raw = await fs.readFile(filePath, 'utf-8');
    trainingData = JSON.parse(raw);
  } catch {
    trainingData = { programs: [], livestreams: [], videos: [] };
  }

  const programs = (trainingData.programs || [])
    .filter((p) => p.active !== false)
    .map((p) => {
      const items = Array.isArray(p.items) ? p.items : [];
      const firstThumbItem = items.find((it) => it.thumbnail || getYouTubeThumbnail(it.url));
      const autoCover =
        p.coverImage ||
        firstThumbItem?.thumbnail ||
        (firstThumbItem ? getYouTubeThumbnail(firstThumbItem.url) : '') ||
        '';

      return {
        ...p,
        coverImage: autoCover,
        itemsCount: items.length,
        modulesCount: Array.isArray(p.modules) ? p.modules.length : 0,
      };
    });

  const yt = await fetchChannelYouTubeContent();

  const livestreams = mergeUniqueByUrlOrId(trainingData.livestreams || [], yt.livestreams || []);
  const videos = mergeUniqueByUrlOrId(trainingData.videos || [], yt.videos || []);

  return (
    <TrainingClient
      programs={programs}
      livestreams={livestreams}
      videos={videos}
      channelUrl={yt.channelUrl}
    />
  );
}
