import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import fs from 'fs/promises';
import path from 'path';
import {
  resolveLiveMasterSession,
  hasAnyPermission,
  hasPermission,
  hasSectionAccess,
  SectionKey,
} from '@/lib/masterAuth';

export const dynamic = 'force-dynamic';

const OWNER = 'molim-team';
const REPO = 'molim-js';

const FILE_MAP: Record<string, { path: string; section: SectionKey }> = {
  scholarships: { path: 'public/scholarships.json', section: 'scholarships' },
  library: { path: 'public/data/library.json', section: 'library' },
  majors: { path: 'src/app/majors/majors_info.json', section: 'majors' },
  partnerships: { path: 'public/data/partnerships.json', section: 'partnerships' },
  training: { path: 'public/data/training.json', section: 'training' },
};

export async function POST(req: NextRequest) {
  const session = await resolveLiveMasterSession(req);
  if (!session) {
    return NextResponse.json({ error: 'غير مصرح — يرجى تسجيل الدخول' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const action = String(body.action || '');

  // Notify scholarship subscribers
  if (action === 'notify-scholarship') {
    if (!hasPermission(session, 'scholarships.notify')) {
      return NextResponse.json({ error: 'غير مصرح بإرسال إشعارات المنح' }, { status: 403 });
    }
    const { scholarship } = body;
    if (!scholarship || typeof scholarship !== 'object') {
      return NextResponse.json({ error: 'Missing scholarship object' }, { status: 400 });
    }
    const origin = req.nextUrl.origin;
    const res = await fetch(`${origin}/api/notify-scholarship`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-notify-secret': process.env.NOTIFY_SECRET || '',
      },
      body: JSON.stringify({ scholarship }),
    });
    const resData = await res.json().catch(() => ({}));
    return NextResponse.json({ ok: res.ok, ...resData }, { status: res.ok ? 200 : res.status });
  }

  // Upload a guide file (e.g. PDF) into public/
  if (action === 'upload-guide-file') {
    if (!hasPermission(session, 'library.upload')) {
      return NextResponse.json({ error: 'ليس لديك صلاحية لرفع ملفات المكتبة' }, { status: 403 });
    }
    const rawName = path.basename(String(body.fileName || '')).trim();
    const contentBase64 = String(body.contentBase64 || '').replace(/^data:[^;]+;base64,/, '').trim();
    if (!rawName || !contentBase64) {
      return NextResponse.json({ error: 'يرجى اختيار ملف صالح' }, { status: 400 });
    }

    const ext = path.extname(rawName).toLowerCase();
    const allowedExts = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.png', '.jpg', '.jpeg', '.webp'];
    if (!allowedExts.includes(ext)) {
      return NextResponse.json({ error: 'صيغة الملف غير مدعومة (المسموح: PDF, Office, صور)' }, { status: 400 });
    }

    const baseWithoutExt = path
      .basename(rawName, ext)
      .replace(/[^\w\u0600-\u06FF-]+/g, '-')
      .replace(/^-+|-+$/g, '') || `guide-${Date.now()}`;
    const safeName = `${baseWithoutExt}${ext}`;
    const repoPath = `public/${safeName}`;
    const githubToken = process.env.GITHUB_TOKEN || '';

    if (githubToken) {
      const ghUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(repoPath).replace(/%2F/g, '/')}`;
      let existingSha: string | undefined;
      const checkRes = await fetch(ghUrl, {
        headers: { Authorization: `token ${githubToken}`, 'Cache-Control': 'no-cache' },
      });
      if (checkRes.ok) {
        const existing = (await checkRes.json()) as { sha?: string };
        existingSha = existing.sha;
      }

      const ghRes = await fetch(ghUrl, {
        method: 'PUT',
        headers: {
          Authorization: `token ${githubToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `Upload library guide file: ${safeName} (${session.email})`,
          content: contentBase64,
          ...(existingSha ? { sha: existingSha } : {}),
        }),
      });

      if (!ghRes.ok) {
        const err = (await ghRes.json().catch(() => ({}))) as { message?: string };
        return NextResponse.json({ error: err.message || 'فشل رفع الملف على GitHub' }, { status: 502 });
      }

      return NextResponse.json({
        ok: true,
        source: 'github',
        filePath: `/${safeName}`,
        fileName: rawName,
      });
    }

    if (process.env.NODE_ENV === 'development' || !githubToken) {
      try {
        const absPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), repoPath);
        await fs.mkdir(path.dirname(absPath), { recursive: true });
        await fs.writeFile(absPath, Buffer.from(contentBase64, 'base64'));
        return NextResponse.json({
          ok: true,
          source: 'local',
          filePath: `/${safeName}`,
          fileName: rawName,
        });
      } catch (err) {
        return NextResponse.json(
          { error: `فشل حفظ الملف محلياً: ${(err as Error).message}` },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ error: 'GITHUB_TOKEN غير مضبوط على السيرفر' }, { status: 500 });
  }

  // Upload an image for training programs (cover, team, partnerships, participants) into public/uploads/training/
  if (action === 'upload-training-image') {
    const canUploadTraining = hasAnyPermission(session, [
      'training.create',
      'training.edit',
      'training.manage_media',
    ]);
    if (!canUploadTraining) {
      return NextResponse.json({ error: 'ليس لديك صلاحية لرفع صور البرامج التدريبية' }, { status: 403 });
    }
    const rawName = path.basename(String(body.fileName || '')).trim();
    const contentBase64 = String(body.contentBase64 || '').replace(/^data:[^;]+;base64,/, '').trim();
    if (!rawName || !contentBase64) {
      return NextResponse.json({ error: 'يرجى اختيار صورة صالحة' }, { status: 400 });
    }

    const ext = path.extname(rawName).toLowerCase();
    const allowedExts = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif'];
    if (!allowedExts.includes(ext)) {
      return NextResponse.json(
        { error: 'صيغة الصورة غير مدعومة (المسموح: PNG, JPG, JPEG, WEBP, GIF, AVIF)' },
        { status: 400 }
      );
    }

    const baseWithoutExt =
      path
        .basename(rawName, ext)
        .replace(/[^\w-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'image';
    const safeName = `${Date.now()}-${baseWithoutExt}${ext}`;
    const repoPath = `public/uploads/training/${safeName}`;
    const publicUrl = `/uploads/training/${safeName}`;
    const githubToken = process.env.GITHUB_TOKEN || '';

    if (githubToken) {
      const ghUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(repoPath).replace(/%2F/g, '/')}`;
      let existingSha: string | undefined;
      const checkRes = await fetch(ghUrl, {
        headers: { Authorization: `token ${githubToken}`, 'Cache-Control': 'no-cache' },
      });
      if (checkRes.ok) {
        const existing = (await checkRes.json()) as { sha?: string };
        existingSha = existing.sha;
      }

      const ghRes = await fetch(ghUrl, {
        method: 'PUT',
        headers: {
          Authorization: `token ${githubToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `Upload training image: ${safeName} (${session.email})`,
          content: contentBase64,
          ...(existingSha ? { sha: existingSha } : {}),
        }),
      });

      if (!ghRes.ok) {
        const err = (await ghRes.json().catch(() => ({}))) as { message?: string };
        return NextResponse.json({ error: err.message || 'فشل رفع الصورة على GitHub' }, { status: 502 });
      }

      if (process.env.NODE_ENV === 'development') {
        try {
          const absPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), repoPath);
          await fs.mkdir(path.dirname(absPath), { recursive: true });
          await fs.writeFile(absPath, Buffer.from(contentBase64, 'base64'));
        } catch {
          // Ignore local mirror write errors
        }
      }

      return NextResponse.json({
        ok: true,
        source: 'github',
        filePath: publicUrl,
        fileName: rawName,
      });
    }

    if (process.env.NODE_ENV === 'development' || !githubToken) {
      try {
        const absPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), repoPath);
        await fs.mkdir(path.dirname(absPath), { recursive: true });
        await fs.writeFile(absPath, Buffer.from(contentBase64, 'base64'));
        return NextResponse.json({
          ok: true,
          source: 'local',
          filePath: publicUrl,
          fileName: rawName,
        });
      } catch (err) {
        return NextResponse.json(
          { error: `فشل حفظ الصورة محلياً: ${(err as Error).message}` },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ error: 'GITHUB_TOKEN غير مضبوط على السيرفر' }, { status: 500 });
  }

  const fileKey = String(body.fileKey || '');
  const target = FILE_MAP[fileKey];
  if (!target) {
    return NextResponse.json({ error: 'ملف غير مدعوم' }, { status: 400 });
  }

  if (!hasSectionAccess(session, target.section)) {
    return NextResponse.json({ error: 'ليس لديك صلاحية لهذا القسم' }, { status: 403 });
  }

  const githubToken = process.env.GITHUB_TOKEN || '';
  const githubUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${target.path}`;

  if (action === 'fetch') {
    if (githubToken) {
      const ghRes = await fetch(githubUrl, {
        headers: {
          Authorization: `token ${githubToken}`,
          'Cache-Control': 'no-cache',
        },
      });
      if (ghRes.ok) {
        const payload = (await ghRes.json()) as { sha: string; content: string };
        const decoded = Buffer.from(payload.content.replace(/\n/g, ''), 'base64').toString('utf-8');
        return NextResponse.json({
          sha: payload.sha,
          data: JSON.parse(decoded),
          source: 'github',
          filePath: target.path,
        });
      }
    }

    // Fallback to local filesystem (useful in development or when GITHUB_TOKEN isn't set)
    try {
      const absPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), target.path);
      const raw = await fs.readFile(absPath, 'utf-8');
      return NextResponse.json({
        sha: 'local-dev',
        data: JSON.parse(raw),
        source: 'local',
        filePath: target.path,
      });
    } catch (err) {
      return NextResponse.json(
        { error: `تعذر قراءة الملف ${target.path}: ${(err as Error).message}` },
        { status: 500 }
      );
    }
  }

  if (action === 'save') {
    const operation = typeof body.operation === 'string' ? body.operation.trim() : '';
    const canSave = (() => {
      const sec = target.section;
      if (sec === 'scholarships') {
        if (operation && ['create', 'edit', 'delete', 'toggle_open'].includes(operation)) {
          return hasPermission(session, `scholarships.${operation}`);
        }
        return hasAnyPermission(session, [
          'scholarships.create',
          'scholarships.edit',
          'scholarships.delete',
          'scholarships.toggle_open',
        ]);
      }
      if (sec === 'library') {
        if (operation && ['create', 'edit', 'delete', 'categories'].includes(operation)) {
          return hasPermission(session, `library.${operation}`);
        }
        return hasAnyPermission(session, [
          'library.create',
          'library.edit',
          'library.delete',
          'library.categories',
        ]);
      }
      if (sec === 'majors') {
        if (operation && ['create', 'edit', 'delete'].includes(operation)) {
          return hasPermission(session, `majors.${operation}`);
        }
        return hasAnyPermission(session, ['majors.create', 'majors.edit', 'majors.delete']);
      }
      if (sec === 'training') {
        if (operation === 'create') return hasPermission(session, 'training.create');
        if (operation === 'delete') return hasPermission(session, 'training.delete');
        if (operation === 'edit') {
          return hasAnyPermission(session, [
            'training.edit',
            'training.manage_media',
            'training.manage_modules',
            'training.manage_questions',
          ]);
        }
        return hasAnyPermission(session, [
          'training.create',
          'training.edit',
          'training.manage_media',
          'training.manage_modules',
          'training.manage_questions',
          'training.delete',
        ]);
      }
      if (sec === 'partnerships') {
        if (operation && ['create', 'edit', 'delete'].includes(operation)) {
          return hasPermission(session, `partnerships.${operation}`);
        }
        return hasAnyPermission(session, [
          'partnerships.create',
          'partnerships.edit',
          'partnerships.delete',
        ]);
      }
      return hasPermission(session, sec);
    })();

    if (!canSave) {
      return NextResponse.json(
        { error: 'ليس لديك صلاحية تنفيذ هذا التعديل في هذا القسم' },
        { status: 403 }
      );
    }

    const { sha, data, commitMessage } = body;
    if (data === undefined || data === null) {
      return NextResponse.json({ error: 'البيانات المرسلة فارغة' }, { status: 400 });
    }
    const msg =
      typeof commitMessage === 'string' && commitMessage.trim()
        ? commitMessage.trim()
        : `Update ${target.path} via Master Dashboard (${session.email})`;

    const formatted = JSON.stringify(data, null, 2);

    if (githubToken && sha && sha !== 'local-dev') {
      const ghRes = await fetch(githubUrl, {
        method: 'PUT',
        headers: {
          Authorization: `token ${githubToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: msg,
          content: Buffer.from(formatted, 'utf-8').toString('base64'),
          sha,
        }),
      });

      if (!ghRes.ok) {
        const err = (await ghRes.json().catch(() => ({}))) as { message?: string };
        return NextResponse.json(
          { error: err.message || 'فشل الحفظ على GitHub' },
          { status: 502 }
        );
      }
      const saved = (await ghRes.json()) as { content?: { sha?: string } };
      if (process.env.NODE_ENV === 'development') {
        try {
          const absPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), target.path);
          await fs.mkdir(path.dirname(absPath), { recursive: true });
          await fs.writeFile(absPath, formatted, 'utf-8');
        } catch {
          // Ignore local mirror write errors
        }
      }
      if (fileKey === 'training') {
        revalidatePath('/training');
        revalidatePath('/training/[id]', 'page');
      }
      return NextResponse.json({
        ok: true,
        source: 'github',
        newSha: saved?.content?.sha || sha,
      });
    }

    // Local dev write fallback when GITHUB_TOKEN is not configured
    if (process.env.NODE_ENV === 'development' || !githubToken) {
      try {
        const absPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), target.path);
        await fs.mkdir(path.dirname(absPath), { recursive: true });
        await fs.writeFile(absPath, formatted, 'utf-8');
        if (fileKey === 'training') {
          revalidatePath('/training');
          revalidatePath('/training/[id]', 'page');
        }
        return NextResponse.json({ ok: true, source: 'local', newSha: 'local-dev' });
      } catch (err) {
        return NextResponse.json(
          { error: `فشل الحفظ المحلي: ${(err as Error).message}` },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ error: 'GITHUB_TOKEN غير مضبوط على السيرفر' }, { status: 500 });
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
}
