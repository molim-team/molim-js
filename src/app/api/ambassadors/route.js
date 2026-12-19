import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

// Simple in-memory rate limiting
const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 25;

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

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': 'https://molim.team',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function POST(req) {
  try {
    const ip =
      req.headers.get('x-forwarded-for') ||
      req.headers.get('x-real-ip') ||
      'unknown';

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'لقد تجاوزت الحد المسموح من الطلبات. يرجى المحاولة لاحقًا.' },
        { status: 429, headers: CORS_HEADERS }
      );
    }

    const body = await req.json();
    const {
      fullName,
      email,
      phone,
      countryCode,
      nationality,
      country,
      city,
      institution,
      university,
      major,
      academicLevel,
      representationTrack,
      presentationVenues,
      venueDetails,
      skills,
      experience,
      previousVolunteering,
      reasonToJoin,
      weeklyHours,
      telegramLink,
      subscribedChannel,
      socialLinks,
      notes,
      honeypot,
    } = body;

    // 1. Honeypot check
    if (honeypot) {
      return NextResponse.json(
        { success: true },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // 2. Server-side validation
    if (
      !fullName ||
      !email ||
      !phone ||
      !countryCode ||
      !nationality ||
      !country ||
      !city ||
      !academicLevel ||
      !representationTrack ||
      !Array.isArray(presentationVenues) ||
      !Array.isArray(skills) ||
      !experience ||
      !previousVolunteering ||
      !reasonToJoin ||
      !weeklyHours ||
      !telegramLink ||
      subscribedChannel !== true
    ) {
      return NextResponse.json(
        { error: 'يرجى تعبئة جميع الحقول المطلوبة' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (presentationVenues.length === 0) {
      return NextResponse.json(
        { error: 'يرجى اختيار مكان واحد على الأقل يمكنك التقديم فيه' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (skills.length === 0) {
      return NextResponse.json(
        { error: 'يرجى اختيار مهارة واحدة على الأقل' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (skills.length > 5) {
      return NextResponse.json(
        { error: 'يمكنك اختيار 5 مهارات كحد أقصى' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'صيغة البريد الإلكتروني غير صحيحة' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const phoneDigits = String(phone).replace(/\D/g, '');
    if (
      !/^\+\d{1,4}$/.test(String(countryCode)) ||
      phoneDigits.length < 6 ||
      phoneDigits.length > 15
    ) {
      return NextResponse.json(
        { error: 'صيغة رقم الهاتف أو رمز الدولة غير صحيحة' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const telegramHandle = String(telegramLink)
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/^t\.me\//i, '')
      .replace(/^@/, '');
    if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(telegramHandle)) {
      return NextResponse.json(
        { error: 'اسم مستخدم التلجرام غير صحيح. مثال: @molim_user' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (String(reasonToJoin).trim().length < 20) {
      return NextResponse.json(
        { error: 'يرجى كتابة دافعك وخطتك كسفير بوضوح (20 حرفًا على الأقل)' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // 3. Prepare Airtable request (uses dedicated ambassador env vars when configured)
    const airtableToken =
      process.env.AIRTABLE_AMBASSADORS_TOKEN || process.env.AIRTABLE_APPLY_TOKEN;
    const baseId =
      process.env.AIRTABLE_AMBASSADORS_BASE_ID || process.env.AIRTABLE_APPLY_BASE_ID;
    const tableName = process.env.AIRTABLE_AMBASSADORS_TABLE_NAME;

    const recordNotes = [
      notes ? String(notes).substring(0, 1600) : '',
      'مشترك في قناة مُلِم على تليجرام: نعم',
    ]
      .filter(Boolean)
      .join('\n');

    const institutionValue = String(institution || university || '').trim();

    // 3. Persist to Supabase ambassador_applications (primary storage)
    let savedToSupabase = false;
    try {
      const sb = getSupabase();
      const { error: sbError } = await sb.from('ambassador_applications').insert({
        full_name: String(fullName).trim().substring(0, 200),
        email: String(email).trim().substring(0, 200),
        phone: `${countryCode} ${phoneDigits}`.substring(0, 50),
        nationality: String(nationality).trim().substring(0, 100),
        country: String(country).trim().substring(0, 100),
        city: String(city).trim().substring(0, 100),
        institution: institutionValue.substring(0, 200),
        major: major ? String(major).trim().substring(0, 150) : '',
        academic_level: String(academicLevel).trim().substring(0, 100),
        representation_track: String(representationTrack).trim().substring(0, 150),
        presentation_venues: presentationVenues.slice(0, 8),
        venue_details: venueDetails ? String(venueDetails).trim().substring(0, 1500) : '',
        skills: skills.slice(0, 5),
        experience: String(experience).substring(0, 2000),
        previous_volunteering: String(previousVolunteering),
        reason_to_join: String(reasonToJoin).substring(0, 2000),
        weekly_hours: String(weeklyHours),
        telegram_handle: `@${telegramHandle}`,
        social_links: socialLinks ? String(socialLinks).substring(0, 2000) : '',
        notes: recordNotes,
        status: 'pending',
      });
      if (sbError) {
        console.error('[Ambassadors] Supabase insert error:', sbError);
      } else {
        savedToSupabase = true;
      }
    } catch (sbErr) {
      console.error('[Ambassadors] Supabase error:', sbErr?.message || sbErr);
    }

    // 4. Optional Airtable mirror when configured
    let savedToAirtable = false;
    if (airtableToken && baseId && tableName) {
      const airtableFields = {
        'الاسم الثلاثي': String(fullName).substring(0, 200),
        'البريد الإلكتروني': String(email).substring(0, 200),
        'رقم الهاتف': `${countryCode} ${phoneDigits}`.substring(0, 50),
        'الجنسية': String(nationality).trim().substring(0, 100),
        'الدولة': String(country).trim().substring(0, 100),
        'المدينة': String(city).trim().substring(0, 100),
        'المدرسة / الجامعة / الجهة': institutionValue.substring(0, 200),
        'التخصص / المسار الدراسي': major ? String(major).trim().substring(0, 150) : '',
        'المرحلة الدراسية': String(academicLevel).trim().substring(0, 100),
        'مسار السفارة': String(representationTrack).trim().substring(0, 150),
        'أماكن التقديم المتاحة': presentationVenues.slice(0, 8),
        'تفاصيل أماكن التقديم': venueDetails
          ? String(venueDetails).trim().substring(0, 1500)
          : '',
        'المهارات والخبرات': skills.slice(0, 5),
        'الخبرات والأنشطة السابقة': String(experience).substring(0, 2000),
        'خبرة تطوعية سابقة': previousVolunteering,
        'الدافع وخطة السفير': String(reasonToJoin).substring(0, 2000),
        'التفرغ الأسبوعي': weeklyHours,
        'رابط حساب التلجرام': `@${telegramHandle}`,
        'حسابات السوشيال ميديا': socialLinks
          ? String(socialLinks).substring(0, 2000)
          : '',
        'ملاحظات مقدم الطلب': recordNotes,
      };

      const response = await fetch(
        `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${airtableToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            records: [{ fields: airtableFields }],
            typecast: true,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Airtable Ambassadors API Error:', errorData);
      } else {
        savedToAirtable = true;
      }
    }

    if (!savedToSupabase && !savedToAirtable) {
      return NextResponse.json(
        { error: 'تعذر حفظ الطلب حالياً، يرجى المحاولة لاحقاً' },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true },
      { headers: CORS_HEADERS }
    );
  } catch (error) {
    console.error('Ambassadors API Error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ غير متوقع' },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
