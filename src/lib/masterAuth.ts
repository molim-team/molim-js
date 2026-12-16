import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { NextRequest } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import {
  ALL_SECTIONS,
  checkPermission,
  hasAnyPermission as checkAnyPermission,
  hasSectionAccess as checkSectionAccess,
  ROLE_PRESETS,
  RolePreset,
  SectionKey,
} from '@/lib/permissions';

export { ALL_SECTIONS, ROLE_PRESETS };
export type { RolePreset, SectionKey };

export interface MasterSession {
  uid: string;
  email: string;
  name: string;
  role: string;
  permissions: string[];
  iat: number;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function getSigningSecret(): string {
  return (
    process.env.MASTER_ADMIN_SECRET ||
    process.env.ADMIN_SECRET ||
    process.env.CERT_ADMIN_TOKEN ||
    ''
  );
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return timingSafeEqual(keyBuf, derivedBuf);
}

export function safeEqualStrings(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function createMasterSessionToken(payloadData: Omit<MasterSession, 'iat'>): string {
  const secret = getSigningSecret();
  if (!secret) throw new Error('ADMIN_SECRET / MASTER_ADMIN_SECRET is not configured');
  const fullPayload: MasterSession = {
    ...payloadData,
    iat: Date.now(),
  };
  const payload = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyMasterSessionToken(token: string): MasterSession | null {
  const secret = getSigningSecret();
  if (!secret || !token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;

  const expected = createHmac('sha256', secret).update(payload).digest('base64url');
  if (!safeEqualStrings(expected, sig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as MasterSession;
    if (!parsed || typeof parsed.iat !== 'number') return null;
    if (Date.now() - parsed.iat > SESSION_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getMasterSessionFromRequest(req: NextRequest): MasterSession | null {
  const token = req.headers.get('x-master-token') || '';
  return verifyMasterSessionToken(token);
}

/**
 * يتحقق من التوكن ثم يطابق حالة الحساب وصلاحياته لحظياً من Supabase
 * بحيث لو تم إيقاف عضو أو تعديل رتبته يُطبّق القرار فوراً دون انتظار انتهاء الـ 12 ساعة.
 */
export async function resolveLiveMasterSession(req: NextRequest): Promise<MasterSession | null> {
  const session = getMasterSessionFromRequest(req);
  if (!session) return null;
  if (session.uid === 'bootstrap-master') return session;

  try {
    const sb = getSupabase();
    const { data: user, error } = await sb
      .from('admin_users')
      .select('id, name, email, role, permissions, is_active')
      .eq('id', session.uid)
      .maybeSingle();

    if (error || !user || !user.is_active) return null;

    return {
      uid: user.id,
      email: user.email,
      name: user.name || user.email,
      role: user.role || 'editor',
      permissions: Array.isArray(user.permissions) ? user.permissions : [],
      iat: session.iat,
    };
  } catch {
    // في حال تعذر الاتصال مؤقتاً بـ Supabase نعتمد التوكن الموقّع
    return session;
  }
}

export function hasPermission(session: MasterSession | null, permKey: string): boolean {
  if (!session) return false;
  return checkPermission(session.permissions, permKey);
}

export function hasSectionAccess(session: MasterSession | null, section: SectionKey): boolean {
  if (!session) return false;
  return checkSectionAccess(session.permissions, section);
}

export function hasAnyPermission(session: MasterSession | null, permKeys: string[]): boolean {
  if (!session) return false;
  return checkAnyPermission(session.permissions, permKeys);
}
