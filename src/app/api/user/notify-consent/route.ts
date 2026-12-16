import { NextRequest, NextResponse } from 'next/server';
import {
  getFirebaseServiceAccount,
  getUserNotifyPreferenceAdmin,
  upsertUserNotifyPreferenceAdmin,
  verifyFirebaseIdToken,
} from '@/lib/firebaseAdmin';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!getFirebaseServiceAccount()) {
    return NextResponse.json({ error: 'FIREBASE_ADMIN_NOT_CONFIGURED' }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const idToken = String(body.idToken || '').trim();
  const verified = await verifyFirebaseIdToken(idToken);
  if (!verified) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (body.action === 'get') {
    try {
      const pref = await getUserNotifyPreferenceAdmin(verified.uid);
      return NextResponse.json({ ok: true, ...pref });
    } catch (err) {
      return NextResponse.json(
        { error: (err as Error).message || 'Failed to read preference' },
        { status: 500 }
      );
    }
  }

  const notifyOnNewScholarship = Boolean(body.notifyOnNewScholarship);
  const notifyConsentAnswered =
    body.notifyConsentAnswered === undefined ? true : Boolean(body.notifyConsentAnswered);

  try {
    await upsertUserNotifyPreferenceAdmin(verified.uid, {
      email: verified.email || undefined,
      fullname: verified.displayName || undefined,
      notifyOnNewScholarship,
      notifyConsentAnswered,
    });
    return NextResponse.json({ ok: true, notifyOnNewScholarship, notifyConsentAnswered });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to update preference' },
      { status: 500 }
    );
  }
}
