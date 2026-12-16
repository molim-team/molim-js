import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { getSupabase } from '@/lib/supabase';
import {
  ALL_SECTIONS,
  createMasterSessionToken,
  hashPassword,
  hasPermission,
  hasSectionAccess,
  resolveLiveMasterSession,
  safeEqualStrings,
  verifyPasswordHash,
} from '@/lib/masterAuth';
import { checkPermission } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

// Simple in-memory rate limiter for auth attempts
const authAttempts = new Map<string, { count: number; resetAt: number }>();

function isAuthRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = authAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    authAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  if (entry.count >= 20) return true;
  entry.count++;
  return false;
}

function tryGetSupabase() {
  try {
    return getSupabase();
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (isAuthRateLimited(ip)) {
    return NextResponse.json(
      { error: 'محاولات كثيرة جداً، يرجى الانتظار دقيقة والمحاولة مجدداً.' },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'بيانات الطلب غير صالحة' }, { status: 400 });
  }

  const action = String(body.action || '');

  // 1. Login
  if (action === 'login') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const accessCode = String(body.accessCode || '').trim();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور' },
        { status: 400 }
      );
    }

    // Optional extra access code gate if configured in environment
    const requiredAccessCode = process.env.MASTER_ACCESS_CODE || '';
    if (requiredAccessCode && !safeEqualStrings(accessCode, requiredAccessCode)) {
      await new Promise((r) => setTimeout(r, 600));
      return NextResponse.json({ error: 'رمز الدخول السري غير صحيح' }, { status: 401 });
    }

    // Try Supabase admin_users first
    const sb = tryGetSupabase();
    if (sb) {
      try {
        const { data: user, error } = await sb
          .from('admin_users')
          .select('id, name, email, password_hash, role, permissions, is_active')
          .eq('email', email)
          .maybeSingle();

        if (!error && user) {
          if (!user.is_active) {
            return NextResponse.json(
              { error: 'هذا الحساب موقوف حالياً. تواصل مع الإدارة العليا.' },
              { status: 403 }
            );
          }

          if (!verifyPasswordHash(password, user.password_hash)) {
            await new Promise((r) => setTimeout(r, 600));
            return NextResponse.json(
              { error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' },
              { status: 401 }
            );
          }

          const permissions = Array.isArray(user.permissions)
            ? user.permissions
            : ['*'];

          const token = createMasterSessionToken({
            uid: user.id,
            email: user.email,
            name: user.name || user.email,
            role: user.role || 'super_admin',
            permissions,
          });

          // Update last_login_at (best effort)
          sb.from('admin_users')
            .update({ last_login_at: new Date().toISOString() })
            .eq('id', user.id)
            .then(() => {});

          return NextResponse.json({
            token,
            user: {
              uid: user.id,
              email: user.email,
              name: user.name || user.email,
              role: user.role || 'super_admin',
              permissions,
            },
          });
        }
      } catch {
        // Fallback to bootstrap login if table does not exist yet
      }
    }

    // Bootstrap Master Login fallback (using ADMIN_PASSWORD / MASTER_ADMIN_PASSWORD)
    const masterPassword = process.env.MASTER_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || '';
    const masterEmail = (process.env.MASTER_ADMIN_EMAIL || '').trim().toLowerCase();

    if (
      masterPassword &&
      safeEqualStrings(password, masterPassword) &&
      (!masterEmail || email === masterEmail)
    ) {
      const token = createMasterSessionToken({
        uid: 'bootstrap-master',
        email,
        name: 'المشرف العام',
        role: 'super_admin',
        permissions: ['*'],
      });
      return NextResponse.json({
        token,
        bootstrap: true,
        user: {
          uid: 'bootstrap-master',
          email,
          name: 'المشرف العام',
          role: 'super_admin',
          permissions: ['*'],
        },
      });
    }

    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json(
      { error: 'بيانات الدخول غير صحيحة أو الحساب غير مسجل' },
      { status: 401 }
    );
  }

  // 2. Register with Invite / Activation Code
  if (action === 'register') {
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const inviteCode = String(body.inviteCode || '').trim();

    if (!name || !email || password.length < 8 || !inviteCode) {
      return NextResponse.json(
        { error: 'جميع الحقول مطلوبة (كلمة المرور 8 أحرف على الأقل) مع رمز الدعوة.' },
        { status: 400 }
      );
    }

    const sb = tryGetSupabase();
    if (!sb) {
      return NextResponse.json(
        { error: 'قاعدة بيانات Supabase غير مهيأة لتسجيل الحسابات.' },
        { status: 500 }
      );
    }

    let role = 'super_admin';
    let permissions: string[] = ['*'];
    let inviteRowId: string | null = null;
    let remainingUses: number | null = null;

    const envInviteCode = process.env.MASTER_INVITE_CODE || '';
    const matchesEnvInvite = envInviteCode && safeEqualStrings(inviteCode, envInviteCode);

    if (!matchesEnvInvite) {
      const { data: invite, error: invErr } = await sb
        .from('admin_invites')
        .select('*')
        .eq('code', inviteCode)
        .eq('is_active', true)
        .maybeSingle();

      if (invErr || !invite) {
        return NextResponse.json(
          { error: 'رمز الدعوة غير صالح أو منتهي الصلاحية.' },
          { status: 403 }
        );
      }

      if (invite.expires_at && new Date(invite.expires_at).getTime() < Date.now()) {
        return NextResponse.json({ error: 'انتهت صلاحية رمز الدعوة.' }, { status: 403 });
      }

      if (typeof invite.uses_left === 'number' && invite.uses_left <= 0) {
        return NextResponse.json({ error: 'تم استنفاد عدد مرات استخدام هذا الرمز.' }, { status: 403 });
      }

      role = invite.role || 'super_admin';
      permissions = Array.isArray(invite.permissions) ? invite.permissions : ['*'];
      inviteRowId = invite.id;
      remainingUses = typeof invite.uses_left === 'number' ? invite.uses_left : 1;
    }

    const { data: existing } = await sb
      .from('admin_users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: 'هذا البريد الإلكتروني مسجل مسبقاً.' },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const { data: created, error: createErr } = await sb
      .from('admin_users')
      .insert({
        name,
        email,
        password_hash: passwordHash,
        role,
        permissions,
        is_active: true,
      })
      .select('id, name, email, role, permissions')
      .single();

    if (createErr || !created) {
      return NextResponse.json(
        { error: 'فشل إنشاء الحساب: ' + (createErr?.message || 'خطأ في قاعدة البيانات') },
        { status: 500 }
      );
    }

    if (inviteRowId && remainingUses !== null) {
      const nextUses = Math.max(0, remainingUses - 1);
      await sb
        .from('admin_invites')
        .update({
          uses_left: nextUses,
          is_active: nextUses > 0,
          used_by_email: email,
        })
        .eq('id', inviteRowId);
    }

    const token = createMasterSessionToken({
      uid: created.id,
      email: created.email,
      name: created.name,
      role: created.role,
      permissions: created.permissions,
    });

    return NextResponse.json({
      token,
      user: {
        uid: created.id,
        email: created.email,
        name: created.name,
        role: created.role,
        permissions: created.permissions,
      },
    });
  }

  // All actions below require valid live session
  const session = await resolveLiveMasterSession(req);
  if (!session) {
    return NextResponse.json({ error: 'غير مصرح — يرجى تسجيل الدخول' }, { status: 401 });
  }

  if (action === 'me') {
    return NextResponse.json({ user: session, allSections: ALL_SECTIONS });
  }

  // Access / Roles management
  if (!hasSectionAccess(session, 'access')) {
    return NextResponse.json({ error: 'ليس لديك صلاحية إدارة الحسابات والرتب' }, { status: 403 });
  }

  const sb = tryGetSupabase();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase غير مهيأ' }, { status: 500 });
  }

  if (action === 'list-users') {
    const { data, error } = await sb
      .from('admin_users')
      .select('id, name, email, role, permissions, is_active, created_at, last_login_at')
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ users: data || [] });
  }

  if (action === 'update-user') {
    if (!hasPermission(session, 'access.manage_users')) {
      return NextResponse.json({ error: 'ليس لديك صلاحية تعديل الحسابات والرتب' }, { status: 403 });
    }
    const userId = String(body.userId || '');
    if (!userId) return NextResponse.json({ error: 'userId مطلوب' }, { status: 400 });

    // حماية المشرف من إيقاف حسابه نفسه أو سحب صلاحية إدارة الحسابات من نفسه
    if (userId === session.uid) {
      if (body.is_active === false) {
        return NextResponse.json(
          { error: 'لا يمكنك تعطيل حسابك الشخصي أثناء تسجيل الدخول' },
          { status: 400 }
        );
      }
      if (
        Array.isArray(body.permissions) &&
        !checkPermission(body.permissions as string[], 'access.manage_users')
      ) {
        return NextResponse.json(
          { error: 'لا يمكنك إزالة صلاحية إدارة الحسابات والرتب من حسابك الشخصي' },
          { status: 400 }
        );
      }
    }

    const updates: Record<string, unknown> = {};
    if (typeof body.role === 'string') updates.role = body.role.trim();
    if (Array.isArray(body.permissions)) updates.permissions = body.permissions;
    if (typeof body.is_active === 'boolean') updates.is_active = body.is_active;

    const { error } = await sb.from('admin_users').update(updates).eq('id', userId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'reset-password') {
    if (!hasPermission(session, 'access.reset_password')) {
      return NextResponse.json({ error: 'ليس لديك صلاحية تغيير كلمات المرور' }, { status: 403 });
    }
    const userId = String(body.userId || '');
    const newPassword = String(body.newPassword || '');
    if (!userId || newPassword.length < 8) {
      return NextResponse.json(
        { error: 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل' },
        { status: 400 }
      );
    }
    const passwordHash = hashPassword(newPassword);
    const { error } = await sb
      .from('admin_users')
      .update({ password_hash: passwordHash })
      .eq('id', userId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'list-invites') {
    const { data, error } = await sb
      .from('admin_invites')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ invites: data || [] });
  }

  if (action === 'create-invite') {
    if (!hasPermission(session, 'access.invites')) {
      return NextResponse.json({ error: 'ليس لديك صلاحية توليد رموز الدعوة' }, { status: 403 });
    }
    const role = String(body.role || 'editor').trim();
    const permissions = Array.isArray(body.permissions) && body.permissions.length > 0
      ? body.permissions
      : ['*'];
    const maxUses = Math.max(1, Math.min(100, Number(body.maxUses || 1)));
    const expiresInDays = Number(body.expiresInDays || 7);
    const note = String(body.note || '').trim();

    const code = `MOLIM-${randomBytes(3).toString('hex').toUpperCase()}-${randomBytes(2).toString('hex').toUpperCase()}`;
    const expiresAt =
      expiresInDays > 0
        ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString()
        : null;

    const { data, error } = await sb
      .from('admin_invites')
      .insert({
        code,
        role,
        permissions,
        uses_left: maxUses,
        is_active: true,
        expires_at: expiresAt,
        note,
        created_by: session.email,
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ invite: data });
  }

  if (action === 'revoke-invite') {
    if (!hasPermission(session, 'access.invites')) {
      return NextResponse.json({ error: 'ليس لديك صلاحية تعطيل رموز الدعوة' }, { status: 403 });
    }
    const inviteId = String(body.inviteId || '');
    if (!inviteId) return NextResponse.json({ error: 'inviteId مطلوب' }, { status: 400 });
    const { error } = await sb
      .from('admin_invites')
      .update({ is_active: false })
      .eq('id', inviteId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
}
