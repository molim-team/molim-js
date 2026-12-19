import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { getLiveTrainingData } from '@/lib/trainingData';

const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 25;

function checkRateLimit(ip) {
  const now = Date.now();
  const rec = rateLimitStore.get(ip) || { count: 0, startTime: now };
  if (now - rec.startTime > RATE_LIMIT_WINDOW_MS) {
    rec.count = 1;
    rec.startTime = now;
  } else {
    rec.count += 1;
  }
  rateLimitStore.set(ip, rec);
  return rec.count <= MAX_REQUESTS_PER_WINDOW;
}

function normalizeCode(val = '') {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove Arabic diacritics
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ');
}

export async function POST(req) {
  try {
    const ip =
      req.headers.get('x-forwarded-for') ||
      req.headers.get('x-real-ip') ||
      'unknown';

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'تم تجاوز الحد المسموح من المحاولات. يرجى المحاولة بعد قليل.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const programId = String(body.programId || '').trim();
    const episodeId = String(body.episodeId || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const code = String(body.code || '').trim();

    if (!programId || !episodeId) {
      return NextResponse.json({ error: 'بيانات الحلقة غير مكتملة.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'يرجى إدخال بريد إلكتروني صحيح.' }, { status: 400 });
    }
    if (!code) {
      return NextResponse.json({ error: 'يرجى كتابة كود الحلقة.' }, { status: 400 });
    }

    // 1. Load live training program & episode from GitHub/local
    const trainingData = await getLiveTrainingData();
    const program = (trainingData.programs || []).find(
      (p) => p.id === programId && p.active !== false
    );
    if (!program) {
      return NextResponse.json({ error: 'البرنامج التدريبي غير موجود.' }, { status: 404 });
    }

    const episode = (program.items || []).find((it) => it.id === episodeId);
    if (!episode) {
      return NextResponse.json({ error: 'الحلقة غير موجودة.' }, { status: 404 });
    }

    // 2. Check 24-hour attendance window
    if (!episode.attendanceOpenedAt) {
      return NextResponse.json(
        { error: 'لم يُفتح تسجيل الحضور لهذه الحلقة بعد.' },
        { status: 400 }
      );
    }

    const closedAtMs = episode.attendanceClosedAt
      ? new Date(episode.attendanceClosedAt).getTime()
      : new Date(episode.attendanceOpenedAt).getTime() + 24 * 60 * 60 * 1000;

    if (episode.attendanceManuallyClosed || Date.now() > closedAtMs) {
      return NextResponse.json(
        {
          expired: true,
          error: 'راحت عليك يا عسل 😅 انتهت مهلة الـ 24 ساعة لتسجيل حضور هذه الحلقة!',
        },
        { status: 410 }
      );
    }

    // 3. Verify secret code
    const expectedCode = normalizeCode(episode.attendanceCode || '');
    if (!expectedCode) {
      return NextResponse.json(
        { error: 'لم يتم ضبط كود لهذه الحلقة بعد.' },
        { status: 400 }
      );
    }
    if (normalizeCode(code) !== expectedCode) {
      return NextResponse.json(
        { error: 'الكود غير صحيح — تأكد من الكلمة أو الرقم المذكور داخل الحلقة.' },
        { status: 400 }
      );
    }

    // 4. Verify the email is registered in this training program
    const sb = getSupabase();
    const { data: regRow, error: regErr } = await sb
      .from('training_registrations')
      .select('id, full_name_ar')
      .eq('program_id', programId)
      .eq('email', email)
      .maybeSingle();

    if (regErr) {
      console.error('[training-attendance] Registration check error:', regErr);
      return NextResponse.json(
        { error: 'تعذر التحقق من تسجيلك حالياً، يرجى المحاولة لاحقاً.' },
        { status: 500 }
      );
    }

    if (!regRow) {
      return NextResponse.json(
        {
          notRegistered: true,
          error: 'هذا البريد غير مسجّل في البرنامج التدريبي بعد — سجّل أولاً من زر «التسجيل في البرنامج التدريبي» بالأعلى ثم سجّل حضورك.',
        },
        { status: 400 }
      );
    }

    // 5. Record attendance
    const { error: insertErr } = await sb.from('training_attendance').insert({
      program_id: programId,
      episode_id: episodeId,
      episode_title: episode.title || '',
      email,
    });

    if (insertErr) {
      if (insertErr.code === '23505') {
        return NextResponse.json({
          success: true,
          alreadyCheckedIn: true,
          message: `أهلاً ${regRow.full_name_ar} — تم تسجيل حضورك لهذه الحلقة مسبقاً ✅`,
        });
      }
      console.error('[training-attendance] Insert error:', insertErr);
      return NextResponse.json(
        { error: 'تعذر حفظ الحضور حالياً. تأكد من إنشاء جدول training_attendance في Supabase.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `كفو يا ${regRow.full_name_ar}! تم تسجيل حضورك لهذه الحلقة بنجاح 🎉`,
    });
  } catch (err) {
    console.error('[training-attendance] Unexpected error:', err);
    return NextResponse.json(
      { error: 'حدث خطأ غير متوقع، يرجى المحاولة لاحقاً.' },
      { status: 500 }
    );
  }
}
