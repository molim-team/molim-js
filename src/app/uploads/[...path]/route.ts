import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

const GH_OWNER = 'molim-team';
const GH_REPO = 'molim-js';

const ALLOWED_FOLDERS = new Set(['training', 'contributors']);
const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!Array.isArray(segments) || segments.length !== 2) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const [folder, rawFileName] = segments;
  if (!ALLOWED_FOLDERS.has(folder)) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const safeFileName = path.basename(rawFileName || '');
  if (!safeFileName || safeFileName !== rawFileName || safeFileName.includes('..')) {
    return new NextResponse('Invalid path', { status: 400 });
  }

  const ext = path.extname(safeFileName).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    return new NextResponse('Unsupported file type', { status: 404 });
  }

  // 1. Try local public/uploads/<folder>/<file> first
  try {
    const absPath = path.join(process.cwd(), 'public', 'uploads', folder, safeFileName);
    const buf = await fs.readFile(absPath);
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    // Not in local static bundle yet — fetch live from GitHub
  }

  // 2. Fallback: fetch freshly uploaded image from GitHub so it renders immediately before Vercel rebuilds
  const githubToken = process.env.GITHUB_TOKEN || '';
  if (!githubToken) {
    return new NextResponse('Not Found', { status: 404 });
  }

  try {
    const repoPath = `public/uploads/${folder}/${safeFileName}`;
    const ghUrl = `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${encodeURIComponent(repoPath).replace(/%2F/g, '/')}`;
    const ghRes = await fetch(ghUrl, {
      headers: {
        Authorization: `token ${githubToken}`,
        Accept: 'application/vnd.github.v3.raw',
        'Cache-Control': 'no-cache',
      },
      cache: 'no-store',
    });

    if (!ghRes.ok) {
      return new NextResponse('Not Found', { status: 404 });
    }

    const arrayBuf = await ghRes.arrayBuffer();
    return new NextResponse(Buffer.from(arrayBuf), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new NextResponse('Not Found', { status: 404 });
  }
}
