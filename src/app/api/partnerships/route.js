import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

// Simple in-memory rate limiting
const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

function checkRateLimit(ip) {
  const now = Date.now();
  const userRecord = rateLimitStore.get(ip) || { count: 0, startTime: now };

  if (now - userRecord.startTime > RATE_LIMIT_WINDOW_MS) {
    userRecord.count = 1;
    userRecord.startTime = now;
  } else {
    userRecord.count++;
  }

  rateLimitStore.set(ip, userRecord);
  return userRecord.count <= MAX_REQUESTS_PER_WINDOW;
}

function cleanStr(val, maxLen = 1500) {
  if (val === undefined || val === null) return '';
  return String(val).trim().substring(0, maxLen);
}

export async function POST(req) {
  try {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'لقد تجاوزت الحد المسموح من الطلبات. يرجى المحاولة لاحقاً.' },
        { status: 429 }
      );
    }

    const body = await req.json();

    // Honeypot check
    if (body.honeypot) {
      return NextResponse.json({ success: true });
    }

    const orgName = cleanStr(body.orgName, 200);
    const contactName = cleanStr(body.contactName, 150);
    const contactRole = cleanStr(body.contactRole, 150);
    const email = cleanStr(body.email, 200);
    const phone = cleanStr(body.phone, 50);
    const track = cleanStr(body.track, 150);
    const level = cleanStr(body.level, 150);
    const partnerType = cleanStr(body.partnerType, 150);
    const details = cleanStr(body.details, 4000);

    if (!orgName || !contactName || !email || !details) {
      return NextResponse.json(
        { error: 'يرجى تعبئة الحقول الأساسية المطلوبة.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'صيغة البريد الإلكتروني غير صحيحة.' },
        { status: 400 }
      );
    }

    const sb = getSupabase();
    const { error: sbError } = await sb.from('partnership_requests').insert({
      org_name: orgName,
      partner_type: partnerType,
      contact_name: contactName,
      contact_role: contactRole,
      email,
      phone,
      track,
      cooperation_level: level,
      details,
      status: 'pending',
    });

    if (sbError) {
      console.error('[Partnerships] Supabase insert error:', sbError);
      return NextResponse.json(
        { error: 'تعذر حفظ طلب الشراكة حالياً، يرجى المحاولة لاحقاً.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Partnerships API Error:', err);
    return NextResponse.json({ error: 'حدث خطأ أثناء إرسال الطلب' }, { status: 500 });
  }
}
