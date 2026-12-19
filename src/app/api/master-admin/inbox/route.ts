import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { Resend } from 'resend';
import { getSupabase } from '@/lib/supabase';
import { resolveLiveMasterSession, hasPermission, hasSectionAccess } from '@/lib/masterAuth';

export const dynamic = 'force-dynamic';

const GH_OWNER = 'molim-team';
const GH_REPO = 'molim-js';

async function deleteContributorAsset(publicPath: string, reason: string) {
  const trimmed = String(publicPath || '').trim();
  if (!trimmed.startsWith('/uploads/contributors/') || trimmed.includes('..')) return false;
  const safeFileName = path.basename(trimmed);
  if (!safeFileName) return false;

  const repoPath = `public/uploads/contributors/${safeFileName}`;
  let deleted = false;

  // Delete local file if present
  try {
    const absPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), repoPath);
    await fs.unlink(absPath);
    deleted = true;
  } catch {
    // File may not exist locally
  }

  // Delete from GitHub in production when GITHUB_TOKEN is configured
  const githubToken = process.env.GITHUB_TOKEN || '';
  if (githubToken && process.env.NODE_ENV !== 'development') {
    try {
      const ghUrl = `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${encodeURIComponent(repoPath).replace(/%2F/g, '/')}`;
      const checkRes = await fetch(ghUrl, {
        headers: { Authorization: `token ${githubToken}`, 'Cache-Control': 'no-cache' },
      });
      if (checkRes.ok) {
        const existing = (await checkRes.json()) as { sha?: string };
        if (existing.sha) {
          const delRes = await fetch(ghUrl, {
            method: 'DELETE',
            headers: {
              Authorization: `token ${githubToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              message: `Cleanup contributor image (${reason}): ${safeFileName}`,
              sha: existing.sha,
            }),
          });
          if (delRes.ok) deleted = true;
        }
      }
    } catch {
      // Ignore remote cleanup errors
    }
  }

  return deleted;
}

function tryGetSupabase() {
  try {
    return getSupabase();
  } catch {
    return null;
  }
}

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
  const sb = tryGetSupabase();
  if (!sb) {
    return NextResponse.json({
      error: 'إعدادات Supabase غير متوفرة (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)',
      items: [],
    }, { status: 500 });
  }

  if (action === 'list-contributions') {
    if (!hasSectionAccess(session, 'inbox') && !hasSectionAccess(session, 'training')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
    }
    const { data, error } = await sb
      .from('contribute_submissions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      return NextResponse.json({ items: [], warning: error.message, tableMissing: true });
    }
    const DEPT_ALIASES: Record<string, string> = {
      'البرمجة وتقنية المعلومات (IT)': 'تقنية المعلومات IT',
      'الدعم الفني': 'الدعم',
      'إدارة قروبات المنح (تليجرام)': 'إدارة المجموعات',
    };
    const normalizeDept = (d: string) => DEPT_ALIASES[d.trim()] || d.trim();

    const normalized = (data || []).map((row) => {
      const rawFields = Array.isArray(row.volunteer_fields)
        ? row.volunteer_fields
        : row.volunteer_fields
          ? [String(row.volunteer_fields)]
          : [];
      const departments = Array.from(
        new Set(
          rawFields
            .map((f: unknown) => normalizeDept(String(f || '')))
            .filter(Boolean)
        )
      );
      return {
        ...row,
        departments,
        department: row.department ? normalizeDept(String(row.department)) : (departments.join('، ') || 'غير محدد'),
        telegram_handle: row.telegram_handle || row.telegram_link || '',
        admin_note: row.admin_note ?? row.internal_notes ?? '',
        residence: row.residence || '',
        status: row.status === 'new' ? 'pending' : (row.status || 'pending'),
      };
    });
    return NextResponse.json({ items: normalized });
  }

  if (action === 'update-contribution') {
    const status = String(body.status || 'reviewed');
    const isStoryPublish = body.isStoryAction === true;
    const allowed = isStoryPublish
      ? hasPermission(session, 'inbox.publish_stories')
      : status === 'converted'
      ? hasPermission(session, 'inbox.convert') ||
        hasPermission(session, 'inbox.review') ||
        hasPermission(session, 'training.edit')
      : hasPermission(session, 'inbox.review') || hasPermission(session, 'training.edit');
    if (!allowed) {
      return NextResponse.json({ error: 'ليس لديك صلاحية تنفيذ هذا الإجراء في الوارد' }, { status: 403 });
    }
    const id = String(body.id || '');
    const adminNote = typeof body.admin_note === 'string' ? body.admin_note : undefined;
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });

    const updates: Record<string, unknown> = { status };
    if (adminNote !== undefined) updates.internal_notes = adminNote;

    // Auto-cleanup proof screenshot on approval/conversion (and unused logo on rejection) to save storage
    if (['approved', 'converted', 'rejected'].includes(status)) {
      const { data: existingRow } = await sb
        .from('contribute_submissions')
        .select('type, details')
        .eq('id', id)
        .single();

      if (existingRow && existingRow.type === 'training_contributor' && typeof existingRow.details === 'string') {
        let nextDetails = existingRow.details;
        const proofMatch = nextDetails.match(/إثبات المساهمة:\s*(\/uploads\/contributors\/\S+)/);
        if (proofMatch?.[1]) {
          await deleteContributorAsset(proofMatch[1], `proof-${status}`);
          nextDetails = nextDetails.replace(
            proofMatch[0],
            'إثبات المساهمة: (تم حذف لقطة الشاشة تلقائياً بعد المراجعة لتوفير المساحة)'
          );
        }

        if (status === 'rejected') {
          const logoMatch = nextDetails.match(/صورة الشعار:\s*(\/uploads\/contributors\/\S+)/);
          if (logoMatch?.[1]) {
            await deleteContributorAsset(logoMatch[1], 'logo-rejected');
            nextDetails = nextDetails.replace(
              logoMatch[0],
              'صورة الشعار: (تم حذف الصورة تلقائياً بعد الرفض لتوفير المساحة)'
            );
          }
        }

        if (nextDetails !== existingRow.details) {
          updates.details = nextDetails;
        }
      }
    }

    const { error } = await sb.from('contribute_submissions').update(updates).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'delete-contribution') {
    const allowed =
      hasPermission(session, 'inbox.review') ||
      hasPermission(session, 'training.edit') ||
      hasPermission(session, 'training.delete');
    if (!allowed) {
      return NextResponse.json({ error: 'ليس لديك صلاحية حذف هذا الطلب' }, { status: 403 });
    }
    const id = String(body.id || '');
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });

    const { data: existingRow } = await sb
      .from('contribute_submissions')
      .select('type, details')
      .eq('id', id)
      .single();

    if (existingRow && existingRow.type === 'training_contributor' && typeof existingRow.details === 'string') {
      const proofMatch = existingRow.details.match(/إثبات المساهمة:\s*(\/uploads\/contributors\/\S+)/);
      if (proofMatch?.[1]) await deleteContributorAsset(proofMatch[1], 'proof-deleted');
      const logoMatch = existingRow.details.match(/صورة الشعار:\s*(\/uploads\/contributors\/\S+)/);
      if (logoMatch?.[1]) await deleteContributorAsset(logoMatch[1], 'logo-deleted');
    }

    const { error } = await sb.from('contribute_submissions').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'delete-training-registration') {
    const allowed =
      hasPermission(session, 'training.edit') ||
      hasPermission(session, 'training.delete');
    if (!allowed) {
      return NextResponse.json({ error: 'ليس لديك صلاحية حذف المسجّلين' }, { status: 403 });
    }
    const id = String(body.id || '');
    const programId = String(body.programId || '');
    const email = String(body.email || '').trim().toLowerCase();
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });

    if (programId && email) {
      await sb
        .from('training_attendance')
        .delete()
        .eq('program_id', programId)
        .eq('email', email);
    }

    const { error } = await sb.from('training_registrations').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'list-partnerships') {
    if (!hasSectionAccess(session, 'partnerships') && !hasSectionAccess(session, 'inbox')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
    }
    const { data, error } = await sb
      .from('partnership_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      return NextResponse.json({ items: [], warning: error.message, tableMissing: true });
    }
    const DEPT_ALIASES: Record<string, string> = {
      'البرمجة وتقنية المعلومات (IT)': 'تقنية المعلومات IT',
      'الدعم الفني': 'الدعم',
      'إدارة قروبات المنح (تليجرام)': 'إدارة المجموعات',
    };
    const normalizeDept = (d: string) => DEPT_ALIASES[d.trim()] || d.trim();

    const normalized = (data || []).map((row) => {
      const rawFields = Array.isArray(row.volunteer_fields)
        ? row.volunteer_fields
        : row.volunteer_fields
          ? [String(row.volunteer_fields)]
          : [];
      const departments = Array.from(
        new Set(
          rawFields
            .map((f: unknown) => normalizeDept(String(f || '')))
            .filter(Boolean)
        )
      );
      return {
        ...row,
        departments,
        department: row.department ? normalizeDept(String(row.department)) : (departments.join('، ') || 'غير محدد'),
        telegram_handle: row.telegram_handle || row.telegram_link || '',
        admin_note: row.admin_note ?? row.internal_notes ?? '',
        residence: row.residence || '',
        status: row.status === 'new' ? 'pending' : (row.status || 'pending'),
      };
    });
    return NextResponse.json({ items: normalized });
  }

  if (action === 'update-partnership') {
    if (!hasPermission(session, 'partnerships.requests') && !hasPermission(session, 'inbox.review')) {
      return NextResponse.json({ error: 'ليس لديك صلاحية تحديث طلبات الشراكة' }, { status: 403 });
    }
    const id = String(body.id || '');
    const status = String(body.status || 'reviewed');
    const adminNote = typeof body.admin_note === 'string' ? body.admin_note : undefined;
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });

    const updates: Record<string, unknown> = { status };
    if (adminNote !== undefined) updates.internal_notes = adminNote;

    const { error } = await sb.from('partnership_requests').update(updates).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'list-ambassadors') {
    if (!hasSectionAccess(session, 'ambassadors') && !hasSectionAccess(session, 'inbox') && !hasPermission(session, 'certificates')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
    }
    const { data, error } = await sb
      .from('ambassador_applications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(300);

    if (error) {
      return NextResponse.json({ items: [], warning: error.message, tableMissing: true });
    }
    const DEPT_ALIASES: Record<string, string> = {
      'البرمجة وتقنية المعلومات (IT)': 'تقنية المعلومات IT',
      'الدعم الفني': 'الدعم',
      'إدارة قروبات المنح (تليجرام)': 'إدارة المجموعات',
    };
    const normalizeDept = (d: string) => DEPT_ALIASES[d.trim()] || d.trim();

    const normalized = (data || []).map((row) => {
      const rawFields = Array.isArray(row.volunteer_fields)
        ? row.volunteer_fields
        : row.volunteer_fields
          ? [String(row.volunteer_fields)]
          : [];
      const departments = Array.from(
        new Set(
          rawFields
            .map((f: unknown) => normalizeDept(String(f || '')))
            .filter(Boolean)
        )
      );
      return {
        ...row,
        departments,
        department: row.department ? normalizeDept(String(row.department)) : (departments.join('، ') || 'غير محدد'),
        telegram_handle: row.telegram_handle || row.telegram_link || '',
        admin_note: row.admin_note ?? row.internal_notes ?? '',
        residence: row.residence || '',
        status: row.status === 'new' ? 'pending' : (row.status || 'pending'),
      };
    });
    return NextResponse.json({ items: normalized });
  }

  if (action === 'update-ambassador') {
    if (!hasPermission(session, 'ambassadors.review') && !hasPermission(session, 'inbox.review') && !hasPermission(session, 'certificates')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
    }
    const id = String(body.id || '');
    const status = String(body.status || 'reviewed');
    const adminNote = typeof body.admin_note === 'string' ? body.admin_note : undefined;
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });

    const updates: Record<string, unknown> = { status };
    if (adminNote !== undefined) updates.internal_notes = adminNote;

    const { error } = await sb.from('ambassador_applications').update(updates).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'delete-ambassador') {
    if (!hasPermission(session, 'ambassadors.delete') && !hasPermission(session, 'inbox.review')) {
      return NextResponse.json({ error: 'ليس لديك صلاحية حذف طلبات السفراء' }, { status: 403 });
    }
    const id = String(body.id || '');
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });

    const { error } = await sb.from('ambassador_applications').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'list-volunteers') {
    if (!hasSectionAccess(session, 'volunteers') && !hasSectionAccess(session, 'inbox') && !hasPermission(session, 'certificates')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
    }
    const { data, error } = await sb
      .from('volunteer_applications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(300);

    if (error) {
      return NextResponse.json({ items: [], warning: error.message, tableMissing: true });
    }
    const DEPT_ALIASES: Record<string, string> = {
      'البرمجة وتقنية المعلومات (IT)': 'تقنية المعلومات IT',
      'الدعم الفني': 'الدعم',
      'إدارة قروبات المنح (تليجرام)': 'إدارة المجموعات',
    };
    const normalizeDept = (d: string) => DEPT_ALIASES[d.trim()] || d.trim();

    const normalized = (data || []).map((row) => {
      const rawFields = Array.isArray(row.volunteer_fields)
        ? row.volunteer_fields
        : row.volunteer_fields
          ? [String(row.volunteer_fields)]
          : [];
      const departments = Array.from(
        new Set(
          rawFields
            .map((f: unknown) => normalizeDept(String(f || '')))
            .filter(Boolean)
        )
      );
      return {
        ...row,
        departments,
        department: row.department ? normalizeDept(String(row.department)) : (departments.join('، ') || 'غير محدد'),
        telegram_handle: row.telegram_handle || row.telegram_link || '',
        admin_note: row.admin_note ?? row.internal_notes ?? '',
        residence: row.residence || '',
        status: row.status === 'new' ? 'pending' : (row.status || 'pending'),
      };
    });
    return NextResponse.json({ items: normalized });
  }

  if (action === 'update-volunteer') {
    if (!hasPermission(session, 'volunteers.review') && !hasPermission(session, 'inbox.review') && !hasPermission(session, 'certificates')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
    }
    const id = String(body.id || '');
    const rawStatus = String(body.status || 'new');
    const status = rawStatus === 'pending' ? 'new' : rawStatus;
    const adminNote = typeof body.admin_note === 'string' ? body.admin_note : undefined;
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });

    const updates: Record<string, unknown> = { status };
    if (adminNote !== undefined) updates.internal_notes = adminNote;

    let { error } = await sb.from('volunteer_applications').update(updates).eq('id', id);
    if (error && error.code === '23514') {
      // Fallback if DB check constraint only allows new/accepted/rejected
      const fallbackUpdates: Record<string, unknown> = { status: 'new' };
      if (adminNote !== undefined) fallbackUpdates.internal_notes = adminNote;
      const retry = await sb.from('volunteer_applications').update(fallbackUpdates).eq('id', id);
      error = retry.error;
    }
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'delete-volunteer') {
    if (!hasPermission(session, 'volunteers.delete') && !hasPermission(session, 'inbox.review')) {
      return NextResponse.json({ error: 'ليس لديك صلاحية حذف طلبات التطوع' }, { status: 403 });
    }
    const id = String(body.id || '');
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });

    const { error } = await sb.from('volunteer_applications').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'send-application-email') {
    const targetType = body.targetType === 'ambassador' ? 'ambassador' : 'volunteer';
    const hasEmailPerm =
      targetType === 'ambassador'
        ? hasPermission(session, 'ambassadors.email') || hasPermission(session, 'ambassadors.review') || hasPermission(session, 'inbox.review')
        : hasPermission(session, 'volunteers.email') || hasPermission(session, 'volunteers.review') || hasPermission(session, 'inbox.review');

    if (!hasEmailPerm) {
      return NextResponse.json({ error: 'ليس لديك صلاحية إرسال إيميل للمتقدمين' }, { status: 403 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'مفتاح RESEND_API_KEY غير مضبوط على السيرفر' }, { status: 500 });
    }

    const to = String(body.to || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();
    const fullName = String(body.fullName || '').trim();
    const department = String(body.department || '').trim();
    const templateType = String(body.templateType || 'standard');
    const referenceCode = String(body.referenceCode || '').trim();
    const senderEmail = body.sender === 'info@molim.team' ? 'info@molim.team' : 'hr@molim.team';
    const fromLabel =
      senderEmail === 'hr@molim.team' ? 'الموارد البشرية - مُلِم <hr@molim.team>' : 'فريق مُلِم <info@molim.team>';

    if (!to || !subject || !message) {
      return NextResponse.json({ error: 'يرجى تعبئة البريد والعنوان ونص الرسالة' }, { status: 400 });
    }

    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const htmlMessage = esc(message).replace(/\n/g, '<br />');

    const html =
      templateType === 'stage2'
        ? `
      <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Arial, sans-serif; background:#f8fafc; padding:24px; color:#0f172a;">
        <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #e2e8f0;">
          <div style="padding:24px 24px 20px; text-align:center; background:linear-gradient(135deg,#1a3a6e,#0f2347);">
            <img src="https://www.molim.team/images/logo-mark-white.png" alt="مُلِم | MOLIM" style="display:block; margin:0 auto 8px; height:54px; width:auto;" />
            <div style="font-size:13px; font-weight:800; color:#ffffff; letter-spacing:1.5px; opacity:0.92;">MOLIM • مُلِم</div>
          </div>

          <div style="padding:28px 24px; text-align:center;">
            <div style="font-size:28px; font-weight:900; color:#ff4500; margin-bottom:6px;">تهانينا!</div>
            <div style="font-size:18px; font-weight:800; color:#1a3a6e; margin-bottom:20px;">تم تأهيلك للمرحلة الثانية</div>

            ${fullName ? `<div style="font-size:16px; font-weight:800; color:#0f172a; margin-bottom:14px;">عزيزي/عزيزتي ${esc(fullName)}،</div>` : ''}
            ${department ? `<div style="display:inline-block; margin-bottom:16px; padding:4px 12px; border-radius:999px; background:#eff6ff; color:#1a3a6e; font-size:12px; font-weight:700;">${targetType === 'ambassador' ? 'المسار' : 'القسم'}: ${esc(department)}</div>` : ''}

            <div style="font-size:15px; line-height:1.85; color:#334155; text-align:center; margin-bottom:24px;">
              ${htmlMessage}
            </div>

            <div style="text-align:right; background:#fff7f5; border:1px solid #fed7cc; border-right:4px solid #ff4500; border-radius:14px; padding:20px; margin-bottom:18px;">
              <div style="font-size:16px; font-weight:800; color:#1a3a6e; margin-bottom:8px;">الخطوة التالية</div>
              <div style="font-size:13px; color:#475569; line-height:1.7; margin-bottom:14px;">
                للمواصلة، يُرجى الانتقال إلى حساب مُلِم الرسمي على تيليجرام واتباع الخطوات التالية:
              </div>

              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; margin-bottom:10px;">
                <span style="display:inline-block; width:24px; height:24px; line-height:24px; text-align:center; border-radius:6px; background:#fff1ed; color:#ff4500; font-weight:800; font-size:13px; margin-left:10px;">1</span>
                <span style="font-size:13px; font-weight:700; color:#0f172a;">رقم تعريفك الخاص هو: </span>
                <span style="display:inline-block; margin-right:6px; padding:3px 10px; border:1px dashed #ff4500; border-radius:6px; color:#ff4500; font-family:monospace; font-size:15px; font-weight:800;">${esc(referenceCode || '00000')}</span>
              </div>

              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; margin-bottom:10px;">
                <span style="display:inline-block; width:24px; height:24px; line-height:24px; text-align:center; border-radius:6px; background:#fff1ed; color:#ff4500; font-weight:800; font-size:13px; margin-left:10px;">2</span>
                <span style="font-size:13px; color:#1e293b; font-weight:600;">اكتب في رسالة واحدة اسمك الثلاثي مقروناً برقم تعريفك الخاص.</span>
              </div>

              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; margin-bottom:16px;">
                <span style="display:inline-block; width:24px; height:24px; line-height:24px; text-align:center; border-radius:6px; background:#fff1ed; color:#ff4500; font-weight:800; font-size:13px; margin-left:10px;">3</span>
                <span style="font-size:13px; color:#1e293b; font-weight:600;">أرسل الرسالة لحساب مُلِم عبر الزر أدناه أو من خلال المعرّف المباشر.</span>
              </div>

              <div style="text-align:center; margin-top:14px;">
                <a href="https://t.me/Molim_Admin" style="display:inline-block; background:#ff4500; color:#ffffff; text-decoration:none; padding:12px 28px; border-radius:10px; font-size:14px; font-weight:800;">
                  الانتقال إلى حساب مُلِم على تيليجرام
                </a>
                <div style="margin-top:10px; font-size:12px; color:#64748b;" dir="ltr">
                  <a href="https://t.me/Molim_Admin" style="color:#1a3a6e;">https://t.me/Molim_Admin</a><br />
                  @Molim_Admin
                </div>
              </div>
            </div>

            <div style="text-align:right; background:#f8fafc; border:1px solid #e2e8f0; border-right:4px solid #1a3a6e; border-radius:12px; padding:16px; margin-bottom:20px;">
              <div style="font-size:14px; font-weight:800; color:#1a3a6e; margin-bottom:6px;">ملاحظة هامة:</div>
              <div style="font-size:12.5px; color:#475569; line-height:1.8;">
                يرجى العلم بأن هذا الإشعار لا يعني القبول النهائي، وإنما يمثل تأهيلاً أولياً للانتقال إلى المرحلة التالية. كما يُرجى التأكد من إدخال اسمك المطابق لما تم تقديمه في الطلب، مع رقمك الخاص الموضح أعلاه، لتسهيل التحقق السريع من بياناتك واعتمادها.
              </div>
            </div>

            <div style="font-size:14px; font-weight:700; color:#1e293b; margin-bottom:18px;">
              نتمنى لك دوام التوفيق والنجاح في المرحلة القادمة!
            </div>

            <div style="border-top:1px dashed #cbd5e1; padding-top:16px; text-align:right; font-size:13px; color:#475569;">
              مع خالص التقدير والامتنان،<br />
              <strong style="color:#0f172a;">قسم الموارد البشرية</strong><br />
              <span dir="ltr">hr@molim.team</span><br />
              <strong style="color:#ff4500;">Molim Team | فريق مُلِم</strong>
            </div>
          </div>

          <div style="padding:18px 24px; background:#eff6ff; font-size:12px; color:#475569; text-align:center;">
            <div style="font-weight:800; color:#1a3a6e; font-size:14px; margin-bottom:4px;">Molim Team | مُلِم</div>
            <div style="margin-bottom:8px;">نؤمن بأن المعرفة تصنع الفرص</div>
            <div><a href="mailto:hr@molim.team" style="color:#ff4500; text-decoration:none;">hr@molim.team</a> | <a href="https://molim.team" style="color:#ff4500; text-decoration:none;">molim.team</a></div>
            <div style="margin-top:6px; font-size:11px; color:#64748b;">© مُلِم - جميع الحقوق محفوظة</div>
          </div>
        </div>
      </div>
    `
        : `
      <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Arial, sans-serif; background:#f8fafc; padding:24px; color:#0f172a;">
        <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #e2e8f0;">
          <div style="background:linear-gradient(135deg,#1a3a6e,#0f2347); padding:22px 24px; color:#ffffff; text-align:center;">
            <img src="https://www.molim.team/images/logo-mark-white.png" alt="مُلِم | MOLIM" style="display:block; margin:0 auto 8px; height:48px; width:auto;" />
            <div style="font-size:18px; font-weight:800;">منصة مُلِم للمنح الدراسية</div>
            <div style="font-size:12px; opacity:0.85; margin-top:4px;">${esc(subject)}</div>
          </div>
          <div style="padding:24px; font-size:15px; line-height:1.8; color:#1e293b;">
            ${htmlMessage}
          </div>
          <div style="padding:14px 24px; background:#f1f5f9; font-size:12px; color:#64748b; text-align:center;">
            هذه الرسالة مرسلة من إدارة منصة مُلِم • <a href="https://molim.team" style="color:#ff4500; text-decoration:none;">molim.team</a>
          </div>
        </div>
      </div>
    `;

    const resend = new Resend(apiKey);
    const { error: sendErr } = await resend.emails.send({
      from: fromLabel,
      replyTo: senderEmail === 'hr@molim.team' ? 'HR@molim.team' : 'info@molim.team',
      to: [to],
      subject,
      html,
    });

    if (sendErr) {
      return NextResponse.json({ error: sendErr.message || 'فشل إرسال الإيميل' }, { status: 500 });
    }

    const id = String(body.id || '');
    const rawNextStatus = typeof body.nextStatus === 'string' && body.nextStatus ? body.nextStatus : undefined;
    if (id && rawNextStatus) {
      const table = targetType === 'ambassador' ? 'ambassador_applications' : 'volunteer_applications';
      const mappedStatus = table === 'volunteer_applications' && rawNextStatus === 'pending' ? 'new' : rawNextStatus;
      const upd = await sb.from(table).update({ status: mappedStatus }).eq('id', id);
      if (upd.error && upd.error.code === '23514' && table === 'volunteer_applications') {
        await sb.from(table).update({ status: 'new' }).eq('id', id);
      }
    }

    return NextResponse.json({ ok: true });
  }

  if (action === 'list-training-registrations') {
    if (!hasSectionAccess(session, 'training') && !hasSectionAccess(session, 'certificates')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
    }
    const { data, error } = await sb
      .from('training_registrations')
      .select('id, program_id, program_title, full_name_ar, full_name_en, email, created_at')
      .order('created_at', { ascending: false })
      .limit(1000);

    if (error) {
      return NextResponse.json({ items: [], attendance: [], warning: error.message, tableMissing: true });
    }

    const { data: attData } = await sb
      .from('training_attendance')
      .select('id, program_id, episode_id, episode_title, email, created_at')
      .order('created_at', { ascending: false })
      .limit(5000);

    return NextResponse.json({ items: data || [], attendance: attData || [] });
  }

  if (action === 'list-certificates') {
    if (!hasSectionAccess(session, 'certificates')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
    }
    const { data, error } = await sb
      .from('certificates')
      .select('id, name, email, cert_type, issue_date, created_at')
      .order('issue_date', { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({ items: [], warning: error.message });
    }
    return NextResponse.json({ items: data || [] });
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
}
