import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { fetchFirestoreUserEmailsAdmin, getFirebaseServiceAccount } from '@/lib/firebaseAdmin';
import { getSupabase } from '@/lib/supabase';
import { resolveLiveMasterSession, hasPermission, hasSectionAccess } from '@/lib/masterAuth';
import { buildBroadcastEmailHTML, BroadcastTemplateId } from '@/lib/broadcastTemplates';

export const dynamic = 'force-dynamic';

const ALLOWED_SENDERS: Record<string, string> = {
  'info@molim.team': 'مُلم <info@molim.team>',
  'partnerships@molim.team': 'شراكات مُلم <partnerships@molim.team>',
  'hr@molim.team': 'متطوعو مُلم <HR@molim.team>',
  'noreply@molim.team': 'مُلم <noreply@molim.team>',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface TrainingProgramStat {
  id: string;
  title: string;
  count: number;
}

async function getTrainingRegistrationStats(): Promise<{
  trainingTotalCount: number;
  trainingPrograms: TrainingProgramStat[];
}> {
  try {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('training_registrations')
      .select('program_id, program_title, email');

    if (error || !Array.isArray(data)) {
      return { trainingTotalCount: 0, trainingPrograms: [] };
    }

    const allEmails = new Set<string>();
    const map = new Map<string, { title: string; emails: Set<string> }>();

    for (const row of data) {
      const email = String(row.email || '').trim().toLowerCase();
      if (!EMAIL_RE.test(email)) continue;
      allEmails.add(email);

      const programId = String(row.program_id || '').trim();
      const programTitle = String(row.program_title || programId || 'برنامج تدريبي').trim();
      if (!programId) continue;

      if (!map.has(programId)) {
        map.set(programId, { title: programTitle, emails: new Set<string>() });
      }
      map.get(programId)!.emails.add(email);
    }

    const trainingPrograms: TrainingProgramStat[] = Array.from(map.entries()).map(
      ([id, info]) => ({
        id,
        title: info.title,
        count: info.emails.size,
      })
    );

    return { trainingTotalCount: allEmails.size, trainingPrograms };
  } catch {
    return { trainingTotalCount: 0, trainingPrograms: [] };
  }
}

async function getTrainingRegistrationEmails(programId: string): Promise<string[]> {
  const sb = getSupabase();
  let q = sb.from('training_registrations').select('email');
  if (programId && programId !== 'all') {
    q = q.eq('program_id', programId);
  }
  const { data, error } = await q;
  if (error) {
    throw new Error(error.message || 'تعذر جلب مسجّلي البرنامج من Supabase');
  }
  const set = new Set<string>();
  for (const row of data || []) {
    const email = String(row.email || '').trim().toLowerCase();
    if (EMAIL_RE.test(email)) set.add(email);
  }
  return Array.from(set);
}

async function getFirestoreEmails(onlySubscribers: boolean): Promise<string[]> {
  if (getFirebaseServiceAccount()) {
    const { allEmails, subscriberEmails } = await fetchFirestoreUserEmailsAdmin();
    return onlySubscribers ? subscriberEmails : allEmails;
  }

  if (!db) {
    throw new Error('إعدادات Firebase غير مهيأة');
  }

  const usersRef = collection(db, 'users');
  const q = onlySubscribers
    ? query(usersRef, where('notifyOnNewScholarship', '==', true))
    : usersRef;
  const snapshot = await getDocs(q);
  const set = new Set<string>();
  snapshot.docs.forEach((d) => {
    const email = String(d.data()?.email || '').trim().toLowerCase();
    if (EMAIL_RE.test(email)) set.add(email);
  });
  return Array.from(set);
}

export async function POST(req: NextRequest) {
  const session = await resolveLiveMasterSession(req);
  if (!session) {
    return NextResponse.json({ error: 'غير مصرح — يرجى تسجيل الدخول' }, { status: 401 });
  }
  if (!hasSectionAccess(session, 'broadcasts')) {
    return NextResponse.json({ error: 'ليس لديك صلاحية لإرسال الإعلانات والبث' }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const action = String(body.action || '');

  if (action === 'stats') {
    const trainingStats = await getTrainingRegistrationStats();
    try {
      if (getFirebaseServiceAccount()) {
        const { allEmails, subscriberEmails } = await fetchFirestoreUserEmailsAdmin();
        return NextResponse.json({
          subscribersCount: subscriberEmails.length,
          allUsersCount: allEmails.length,
          ...trainingStats,
          source: 'firebase-admin',
        });
      }

      const [subscribers, allUsers] = await Promise.all([
        getFirestoreEmails(true),
        getFirestoreEmails(false),
      ]);
      const warning =
        allUsers.length === 0
          ? 'قواعد أمان Firebase تمنع قراءة جدول users بدون حساب خدمة. أضف FIREBASE_SERVICE_ACCOUNT_JSON في .env.local و Vercel لإظهار عدد المسجلين الحقيقي.'
          : undefined;
      return NextResponse.json({
        subscribersCount: subscribers.length,
        allUsersCount: allUsers.length,
        ...trainingStats,
        ...(warning ? { warning } : {}),
      });
    } catch (err) {
      return NextResponse.json(
        {
          subscribersCount: 0,
          allUsersCount: 0,
          ...trainingStats,
          warning: `تعذر جلب إحصائيات المسجلين من Firebase: ${(err as Error).message}. تأكد من إضافة FIREBASE_SERVICE_ACCOUNT_JSON في .env.local و Vercel.`,
        },
        { status: 200 }
      );
    }
  }

  if (action === 'send') {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'مفتاح RESEND_API_KEY غير مضبوط على السيرفر' },
        { status: 500 }
      );
    }

    const subject = String(body.subject || '').trim();
    if (!subject) {
      return NextResponse.json({ error: 'يرجى إدخال عنوان الإيميل (Subject)' }, { status: 400 });
    }

    const senderKey = String(body.sender || 'info@molim.team').trim().toLowerCase();
    const from = ALLOWED_SENDERS[senderKey] || ALLOWED_SENDERS['info@molim.team'];
    const replyToEmail =
      senderKey === 'noreply@molim.team'
        ? 'info@molim.team'
        : senderKey === 'hr@molim.team'
        ? 'HR@molim.team'
        : ALLOWED_SENDERS[senderKey]
        ? senderKey
        : 'info@molim.team';

    const audience = String(body.audience || 'custom');
    const isTest = body.isTest === true;

    if (isTest) {
      if (!hasPermission(session, 'broadcasts.test') && !hasPermission(session, 'broadcasts.send_custom')) {
        return NextResponse.json({ error: 'ليس لديك صلاحية إرسال إيميل تجريبي' }, { status: 403 });
      }
    } else if (audience === 'custom') {
      if (!hasPermission(session, 'broadcasts.send_custom')) {
        return NextResponse.json({ error: 'ليس لديك صلاحية الإرسال لقائمة مخصصة' }, { status: 403 });
      }
    } else if (audience === 'subscribers') {
      if (!hasPermission(session, 'broadcasts.send_subscribers')) {
        return NextResponse.json({ error: 'ليس لديك صلاحية البث لمشتركي الإشعارات' }, { status: 403 });
      }
    } else if (audience === 'all_users') {
      if (!hasPermission(session, 'broadcasts.send_all')) {
        return NextResponse.json({ error: 'ليس لديك صلاحية البث لجميع المسجلين' }, { status: 403 });
      }
    } else if (audience === 'training_program') {
      if (
        !hasPermission(session, 'broadcasts.send_subscribers') &&
        !hasPermission(session, 'broadcasts.send_all') &&
        !hasPermission(session, 'broadcasts.send_custom') &&
        !hasPermission(session, 'training.edit')
      ) {
        return NextResponse.json({ error: 'ليس لديك صلاحية إرسال بريد لمسجّلي البرامج التدريبية' }, { status: 403 });
      }
    }

    let recipients: string[] = [];

    if (audience === 'custom') {
      const rawList = String(body.customEmails || '');
      const unique = new Set(
        rawList
          .split(/[\s,;،\n]+/)
          .map((e) => e.trim().toLowerCase())
          .filter((e) => EMAIL_RE.test(e))
      );
      recipients = Array.from(unique);
    } else if (audience === 'subscribers') {
      recipients = await getFirestoreEmails(true);
    } else if (audience === 'all_users') {
      recipients = await getFirestoreEmails(false);
    } else if (audience === 'training_program') {
      const programId = String(body.programId || 'all').trim();
      recipients = await getTrainingRegistrationEmails(programId);
    } else {
      return NextResponse.json({ error: 'فئة المستلمين غير صالحة' }, { status: 400 });
    }

    if (recipients.length === 0) {
      return NextResponse.json(
        { error: 'لا يوجد مستلمون صالحون لهذه الفئة' },
        { status: 400 }
      );
    }

    const templateId = (String(body.templateId || 'announcement') as BroadcastTemplateId);
    const html = buildBroadcastEmailHTML({
      templateId,
      headline: String(body.headline || subject),
      subtitle: String(body.subtitle || ''),
      sender: senderKey === 'hr@molim.team' ? 'HR@molim.team' : ALLOWED_SENDERS[senderKey] ? senderKey : 'info@molim.team',
      body: String(body.messageBody || ''),
      ctaText: String(body.ctaText || ''),
      ctaUrl: String(body.ctaUrl || ''),
      customHtml: String(body.customHtml || ''),
    });

    const resend = new Resend(apiKey);
    let sent = 0;
    let failed = 0;

    if (recipients.length === 1) {
      const { error } = await resend.emails.send({
        from,
        to: recipients[0],
        replyTo: replyToEmail,
        subject,
        html,
      });
      if (error) {
        return NextResponse.json({ error: error.message || 'فشل إرسال الإيميل' }, { status: 502 });
      }
      sent = 1;
    } else {
      // Resend batch API accepts up to 100 emails per call
      for (let i = 0; i < recipients.length; i += 100) {
        const chunk = recipients.slice(i, i + 100).map((email) => ({
          from,
          to: email,
          replyTo: replyToEmail,
          subject,
          html,
        }));
        const { error } = await resend.batch.send(chunk);
        if (error) {
          failed += chunk.length;
        } else {
          sent += chunk.length;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      total: recipients.length,
      sent,
      failed,
    });
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
}
