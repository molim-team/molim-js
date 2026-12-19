import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 10;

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

function cleanStr(val, maxLen = 200) {
  if (val === undefined || val === null) return '';
  return String(val).trim().slice(0, maxLen);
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
    if (body.honeypot) {
      return NextResponse.json({ success: true });
    }

    const programId = cleanStr(body.programId, 120);
    const programTitle = cleanStr(body.programTitle, 200);
    const fullNameAr = cleanStr(body.fullNameAr, 160);
    const fullNameEn = cleanStr(body.fullNameEn, 160);
    const email = cleanStr(body.email, 200).toLowerCase();

    if (!programId || !programTitle) {
      return NextResponse.json({ error: 'بيانات البرنامج التدريبي غير مكتملة.' }, { status: 400 });
    }
    if (fullNameAr.length < 3) {
      return NextResponse.json(
        { error: 'يرجى كتابة الاسم الكامل بالعربية كما هو في جواز السفر.' },
        { status: 400 }
      );
    }
    if (fullNameEn.length < 3 || !/[a-zA-Z]/.test(fullNameEn)) {
      return NextResponse.json(
        { error: 'يرجى كتابة الاسم الكامل بالإنجليزية كما هو في جواز السفر.' },
        { status: 400 }
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'يرجى إدخال بريد إلكتروني صحيح لاستلام الشهادة عليه.' },
        { status: 400 }
      );
    }

    const sb = getSupabase();
    const { error } = await sb.from('training_registrations').insert({
      program_id: programId,
      program_title: programTitle,
      full_name_ar: fullNameAr,
      full_name_en: fullNameEn,
      email,
    });

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          {
            success: true,
            alreadyRegistered: true,
            message: 'أنت مسجّل مسبقاً في هذا البرنامج التدريبي بهذا البريد الإلكتروني ✅',
          },
          { status: 200 }
        );
      }
      console.error('[training-register] Supabase error:', error);
      return NextResponse.json(
        { error: 'تعذر حفظ التسجيل حالياً. تأكد من إنشاء جدول training_registrations في قاعدة البيانات.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'تم تسجيلك في البرنامج التدريبي بنجاح! ستصلك الشهادة على بريدك الإلكتروني عند إتمام البرنامج 🎉',
    });
  } catch (err) {
    console.error('[training-register] Unexpected error:', err);
    return NextResponse.json(
      { error: 'حدث خطأ غير متوقع، يرجى المحاولة لاحقاً.' },
      { status: 500 }
    );
  }
}
