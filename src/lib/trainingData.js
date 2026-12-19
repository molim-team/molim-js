import fs from 'fs/promises';
import path from 'path';

const GH_OWNER = 'molim-team';
const GH_REPO = 'molim-js';
const TRAINING_FILE_PATH = 'public/data/training.json';

const EMPTY_TRAINING_DATA = { programs: [], livestreams: [], videos: [] };

async function readLocalTrainingData() {
  try {
    const filePath = path.join(process.cwd(), 'public', 'data', 'training.json');
    const raw = await fs.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      programs: Array.isArray(parsed?.programs) ? parsed.programs : [],
      livestreams: Array.isArray(parsed?.livestreams) ? parsed.livestreams : [],
      videos: Array.isArray(parsed?.videos) ? parsed.videos : [],
    };
  } catch {
    return EMPTY_TRAINING_DATA;
  }
}

/**
 * Fetches live training.json directly from GitHub in production so dashboard edits
 * appear immediately without waiting for a Vercel rebuild or ISR cache expiry.
 * Falls back to local public/data/training.json in development or if GitHub is unreachable.
 */
export async function getLiveTrainingData() {
  const githubToken = process.env.GITHUB_TOKEN || '';

  if (process.env.NODE_ENV !== 'development' && githubToken) {
    try {
      const url = `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${TRAINING_FILE_PATH}`;
      const res = await fetch(url, {
        headers: {
          Authorization: `token ${githubToken}`,
          Accept: 'application/vnd.github.v3+json',
          'Cache-Control': 'no-cache',
        },
        cache: 'no-store',
      });

      if (res.ok) {
        const payload = await res.json();
        if (payload?.content) {
          const decoded = Buffer.from(
            String(payload.content).replace(/\n/g, ''),
            'base64'
          ).toString('utf-8');
          const parsed = JSON.parse(decoded);
          return {
            programs: Array.isArray(parsed?.programs) ? parsed.programs : [],
            livestreams: Array.isArray(parsed?.livestreams) ? parsed.livestreams : [],
            videos: Array.isArray(parsed?.videos) ? parsed.videos : [],
          };
        }
      }
    } catch (err) {
      console.error('[trainingData] Live GitHub fetch failed, using local fallback:', err?.message || err);
    }
  }

  return readLocalTrainingData();
}
