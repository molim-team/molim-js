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

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': 'https://molim.team',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function POST(req) {
  try {
    const rawIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    const ip = rawIp.split(',')[0].trim() || 'unknown';
    
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'لقد تجاوزت الحد المسموح من الطلبات. يرجى المحاولة لاحقاً.' },
        {
          status: 429,
          headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
        }
      );
    }

    const body = await req.json();
    const {
      fullName,
      email,
      phone,
      countryCode,
      nationality,
      residence,
      department,
      skills, // Array
      experience,
      previousVolunteering,
      reasonToVolunteer,
      weeklyHours,
      telegramLink,
      subscribedChannel,
      socialLinks,
      notes,
      honeypot
    } = body;

    // 1. Honeypot check
    if (honeypot) {
      // Silently reject if honeypot is filled
      return NextResponse.json({ success: true }, {
        status: 200,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    // 2. Basic Server-side Validation
    if (!fullName || !email || !phone || !countryCode || !nationality || !residence || !department || !Array.isArray(skills) || !experience || !previousVolunteering || !reasonToVolunteer || !weeklyHours || !telegramLink || subscribedChannel !== true) {
      return NextResponse.json({ error: 'يرجى تعبئة جميع الحقول المطلوبة' }, {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    if (typeof department !== 'string' || department.trim().length === 0) {
      return NextResponse.json({ error: 'يرجى اختيار القسم الذي ترغب بالانضمام إليه' }, {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    if (skills.length === 0) {
      return NextResponse.json({ error: 'يرجى اختيار مهارة واحدة على الأقل' }, {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    if (skills.length > 5) {
      return NextResponse.json({ error: 'يمكنك اختيار 5 مهارات كحد أقصى' }, {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'صيغة البريد الإلكتروني غير صحيحة' }, {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    const phoneDigits = String(phone).replace(/\D/g, '');
    if (!/^\+\d{1,4}$/.test(String(countryCode)) || phoneDigits.length < 6 || phoneDigits.length > 15) {
      return NextResponse.json({ error: 'صيغة رقم الهاتف أو رمز الدولة غير صحيحة' }, {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    const telegramHandle = String(telegramLink)
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/^t\.me\//i, '')
      .replace(/^@/, '');
    if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(telegramHandle)) {
      return NextResponse.json({ error: 'اسم مستخدم التلجرام غير صحيح. مثال: @molim_user' }, {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    if (String(reasonToVolunteer).trim().length < 20) {
      return NextResponse.json({ error: 'يرجى كتابة دافعك للتطوع بوضوح (20 حرفًا على الأقل)' }, {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    // 3. Persist to Supabase volunteer_applications (primary storage)
    const recordNotes = [
      notes ? String(notes).substring(0, 1800) : '',
      'مشترك في قناة مُلِم على تليجرام: نعم',
    ].filter(Boolean).join('\n');

    let savedToSupabase = false;
    try {
      const sb = getSupabase();
      const { error: sbError } = await sb.from('volunteer_applications').insert({
        full_name: String(fullName).trim().substring(0, 200),
        email: String(email).trim().substring(0, 200),
        phone: `${countryCode} ${phoneDigits}`.substring(0, 50),
        nationality: String(nationality).trim().substring(0, 100),
        residence: String(residence).trim().substring(0, 100),
        department: String(department).trim().substring(0, 150),
        skills: skills.slice(0, 5),
        experience: String(experience).substring(0, 2000),
        previous_volunteering: String(previousVolunteering),
        reason_to_volunteer: String(reasonToVolunteer).substring(0, 2000),
        weekly_hours: String(weeklyHours),
        telegram_handle: `@${telegramHandle}`,
        social_links: socialLinks ? String(socialLinks).substring(0, 2000) : '',
        notes: recordNotes,
        status: 'pending',
      });
      if (sbError) {
        console.error('[Apply] Supabase insert error:', sbError);
      } else {
        savedToSupabase = true;
      }
    } catch (sbErr) {
      console.error('[Apply] Supabase error:', sbErr?.message || sbErr);
    }

    // 4. Optional Airtable mirror when configured
    const airtableToken = process.env.AIRTABLE_APPLY_TOKEN;
    const baseId = process.env.AIRTABLE_APPLY_BASE_ID;
    const tableName = process.env.AIRTABLE_APPLY_TABLE_NAME;

    let savedToAirtable = false;
    if (airtableToken && baseId && tableName) {
      const airtableFields = {
        "الاسم الثلاثي": String(fullName).substring(0, 200),
        "البريد الإلكتروني": String(email).substring(0, 200),
        "رقم الهاتف": `${countryCode} ${phoneDigits}`.substring(0, 50),
        "الجنسية - الدولة المقيم فيها": `${String(nationality).trim()} — ${String(residence).trim()}`.substring(0, 200),
        "المجال الذي ترغب بالتطوع فيه": [department.trim()],
        "المهارات والخبرات": skills.slice(0, 5),
        "هل لديك أي خبرات أو مشاريع عملت عليها من قبل ويمكنك اخبارنا بها؟": String(experience).substring(0, 2000),
        "هل سبق لك العمل مع فريق تطوعي من قبل أو لا؟": previousVolunteering,
        "لماذا تريد التطوع في فريق مُلِم؟": String(reasonToVolunteer).substring(0, 2000),
        "كم وقت تستطيع تخصيصه اسبوعيا للعمل مع فريق مُلِم؟": weeklyHours,
        "رابط حساب التلجرام": `@${telegramHandle}`,
        "رابط حساباتك بالسوشال ميديا": socialLinks ? String(socialLinks).substring(0, 2000) : '',
        "ملاحظات مقدم الطلب": recordNotes
      };

      const response = await fetch(`https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${airtableToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          records: [
            {
              fields: airtableFields
            }
          ],
          typecast: true
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Airtable API Error:', errorData);
      } else {
        savedToAirtable = true;
      }
    }

    if (!savedToSupabase && !savedToAirtable) {
      return NextResponse.json({ error: 'فشل في إرسال الطلب، يرجى المحاولة لاحقاً' }, {
        status: 500,
        headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
      });
    }

    return NextResponse.json({ success: true }, {
      headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
    });
    
  } catch (error) {
    console.error('Apply API Error:', error);
    return NextResponse.json({ error: 'حدث خطأ غير متوقع' }, {
      status: 500,
      headers: { 'Access-Control-Allow-Origin': 'https://molim.team' }
    });
  }
}