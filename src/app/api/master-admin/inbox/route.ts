import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { resolveLiveMasterSession, hasPermission, hasSectionAccess } from '@/lib/masterAuth';

export const dynamic = 'force-dynamic';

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
    if (!hasSectionAccess(session, 'inbox')) {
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
    return NextResponse.json({ items: data || [] });
  }

  if (action === 'update-contribution') {
    const status = String(body.status || 'reviewed');
    const isStoryPublish = body.isStoryAction === true;
    const allowed = isStoryPublish
      ? hasPermission(session, 'inbox.publish_stories')
      : status === 'converted'
      ? hasPermission(session, 'inbox.convert') || hasPermission(session, 'inbox.review')
      : hasPermission(session, 'inbox.review');
    if (!allowed) {
      return NextResponse.json({ error: 'ليس لديك صلاحية تنفيذ هذا الإجراء في الوارد' }, { status: 403 });
    }
    const id = String(body.id || '');
    const adminNote = typeof body.admin_note === 'string' ? body.admin_note : undefined;
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });

    const updates: Record<string, unknown> = { status };
    if (adminNote !== undefined) updates.admin_note = adminNote;

    const { error } = await sb.from('contribute_submissions').update(updates).eq('id', id);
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
    return NextResponse.json({ items: data || [] });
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
    if (adminNote !== undefined) updates.admin_note = adminNote;

    const { error } = await sb.from('partnership_requests').update(updates).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'list-ambassadors') {
    if (!hasPermission(session, 'inbox') && !hasPermission(session, 'certificates')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
    }
    const { data, error } = await sb
      .from('ambassador_applications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      return NextResponse.json({ items: [], warning: error.message, tableMissing: true });
    }
    return NextResponse.json({ items: data || [] });
  }

  if (action === 'update-ambassador') {
    if (!hasPermission(session, 'inbox') && !hasPermission(session, 'certificates')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
    }
    const id = String(body.id || '');
    const status = String(body.status || 'reviewed');
    const adminNote = typeof body.admin_note === 'string' ? body.admin_note : undefined;
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });

    const updates: Record<string, unknown> = { status };
    if (adminNote !== undefined) updates.admin_note = adminNote;

    const { error } = await sb.from('ambassador_applications').update(updates).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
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
