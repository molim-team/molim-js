import { createSign } from 'crypto';

interface ServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

export function getFirebaseServiceAccount(): ServiceAccount | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as Partial<ServiceAccount>;
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          project_id: parsed.project_id,
          client_email: parsed.client_email,
          private_key: parsed.private_key.replace(/\\n/g, '\n'),
        };
      }
    } catch {
      // Fall through to individual env vars
    }
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '';
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || '';
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n');

  if (projectId && clientEmail && privateKey) {
    return {
      project_id: projectId,
      client_email: clientEmail,
      private_key: privateKey,
    };
  }

  return null;
}

async function getGoogleAccessToken(sa: ServiceAccount): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.token;
  }

  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claim = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    })
  ).toString('base64url');

  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${claim}`);
  const signature = signer.sign(sa.private_key, 'base64url');
  const assertion = `${header}.${claim}.${signature}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`فشل مصادقة Firebase Admin (${res.status}): ${errText.slice(0, 150)}`);
  }

  const data = (await res.json()) as { access_token: string; expires_in?: number };
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
  };
  return data.access_token;
}

interface FirestoreDoc {
  fields?: Record<string, { stringValue?: string; booleanValue?: boolean }>;
}

/**
 * يجلب قائمة إيميلات المستخدمين من Firestore باستخدام حساب الخدمة (Admin)
 * متجاوزاً قيود قواعد الأمان (Firestore Rules) ومع دعم التصفح (Pagination).
 */
export async function fetchFirestoreUserEmailsAdmin(): Promise<{
  allEmails: string[];
  subscriberEmails: string[];
}> {
  const sa = getFirebaseServiceAccount();
  if (!sa) {
    throw new Error('FIREBASE_ADMIN_NOT_CONFIGURED');
  }

  const token = await getGoogleAccessToken(sa);
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const allSet = new Set<string>();
  const subSet = new Set<string>();

  let pageToken = '';
  for (let page = 0; page < 50; page++) {
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/users`
    );
    url.searchParams.set('pageSize', '300');
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`خطأ Firestore REST (${res.status}): ${errText.slice(0, 150)}`);
    }

    const data = (await res.json()) as {
      documents?: FirestoreDoc[];
      nextPageToken?: string;
    };

    for (const doc of data.documents || []) {
      const email = String(doc.fields?.email?.stringValue || '').trim().toLowerCase();
      if (!emailRe.test(email)) continue;
      allSet.add(email);
      if (doc.fields?.notifyOnNewScholarship?.booleanValue === true) {
        subSet.add(email);
      }
    }

    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  let authPageToken = '';
  for (let page = 0; page < 50; page++) {
    const authUrl = new URL(
      `https://identitytoolkit.googleapis.com/v1/projects/${sa.project_id}/accounts:batchGet`
    );
    authUrl.searchParams.set('maxResults', '500');
    if (authPageToken) authUrl.searchParams.set('nextPageToken', authPageToken);

    const authRes = await fetch(authUrl.toString(), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!authRes.ok) {
      break;
    }

    const authData = (await authRes.json()) as {
      users?: Array<{ email?: string }>;
      nextPageToken?: string;
    };

    for (const u of authData.users || []) {
      const email = String(u.email || '').trim().toLowerCase();
      if (emailRe.test(email)) {
        allSet.add(email);
      }
    }

    if (!authData.nextPageToken) break;
    authPageToken = authData.nextPageToken;
  }

  return {
    allEmails: Array.from(allSet),
    subscriberEmails: Array.from(subSet),
  };
}

export async function verifyFirebaseIdToken(idToken: string): Promise<{
  uid: string;
  email: string;
  displayName: string;
} | null> {
  const sa = getFirebaseServiceAccount();
  if (!sa || !idToken) return null;

  const token = await getGoogleAccessToken(sa);
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/projects/${sa.project_id}/accounts:lookup`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ idToken }),
      cache: 'no-store',
    }
  );

  if (!res.ok) return null;

  const data = (await res.json()) as {
    users?: Array<{ localId?: string; email?: string; displayName?: string }>;
  };
  const u = data.users?.[0];
  if (!u?.localId) return null;

  return {
    uid: u.localId,
    email: String(u.email || '').trim().toLowerCase(),
    displayName: String(u.displayName || '').trim(),
  };
}

export async function upsertUserNotifyPreferenceAdmin(
  uid: string,
  opts: {
    email?: string;
    fullname?: string;
    notifyOnNewScholarship: boolean;
    notifyConsentAnswered: boolean;
  }
): Promise<void> {
  const sa = getFirebaseServiceAccount();
  if (!sa) {
    throw new Error('FIREBASE_ADMIN_NOT_CONFIGURED');
  }

  const token = await getGoogleAccessToken(sa);
  const fields: Record<string, { stringValue?: string; booleanValue?: boolean }> = {
    notifyOnNewScholarship: { booleanValue: opts.notifyOnNewScholarship },
    notifyConsentAnswered: { booleanValue: opts.notifyConsentAnswered },
  };
  const maskPaths = ['notifyOnNewScholarship', 'notifyConsentAnswered'];

  if (opts.email) {
    fields.email = { stringValue: opts.email };
    maskPaths.push('email');
  }
  if (opts.fullname) {
    fields.fullname = { stringValue: opts.fullname };
    maskPaths.push('fullname');
  }

  const url = new URL(
    `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/users/${encodeURIComponent(uid)}`
  );
  for (const p of maskPaths) {
    url.searchParams.append('updateMask.fieldPaths', p);
  }

  const res = await fetch(url.toString(), {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fields }),
    cache: 'no-store',
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Firestore PATCH failed (${res.status}): ${errText.slice(0, 150)}`);
  }
}

export async function getUserNotifyPreferenceAdmin(uid: string): Promise<{
  exists: boolean;
  notifyOnNewScholarship: boolean;
  notifyConsentAnswered: boolean;
  hasBooleanPreference: boolean;
  email: string;
}> {
  const sa = getFirebaseServiceAccount();
  if (!sa) {
    throw new Error('FIREBASE_ADMIN_NOT_CONFIGURED');
  }

  const token = await getGoogleAccessToken(sa);
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/users/${encodeURIComponent(uid)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    }
  );

  if (res.status === 404) {
    return {
      exists: false,
      notifyOnNewScholarship: false,
      notifyConsentAnswered: false,
      hasBooleanPreference: false,
      email: '',
    };
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Firestore GET failed (${res.status}): ${errText.slice(0, 150)}`);
  }

  const docData = (await res.json()) as FirestoreDoc;
  const fields = docData.fields || {};
  return {
    exists: true,
    notifyOnNewScholarship: fields.notifyOnNewScholarship?.booleanValue === true,
    notifyConsentAnswered: fields.notifyConsentAnswered?.booleanValue === true,
    hasBooleanPreference: typeof fields.notifyOnNewScholarship?.booleanValue === 'boolean',
    email: String(fields.email?.stringValue || '').trim().toLowerCase(),
  };
}
