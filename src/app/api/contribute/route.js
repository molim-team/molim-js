import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { getSupabase } from '@/lib/supabase';

const GH_OWNER = 'molim-team';
const GH_REPO = 'molim-js';

async function saveContributorImage(rawBase64, rawFileName, prefix) {
  const cleaned = String(rawBase64 || '').replace(/^data:[^;]+;base64,/, '').trim();
  const baseName = path.basename(String(rawFileName || '')).trim();
  if (!cleaned || !baseName) return '';

  const ext = path.extname(baseName).toLowerCase() || '.jpg';
  const allowedExts = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif'];
  if (!allowedExts.includes(ext)) {
    throw new Error('صيغة الصورة غير مدعومة (المسموح: PNG, JPG, WEBP, GIF)');
  }

  const buffer = Buffer.from(cleaned, 'base64');
  if (buffer.length > 2.5 * 1024 * 1024) {
    throw new Error('حجم الصورة كبير جداً (الحد الأقصى 2.5 ميجابايت)');
  }

  const safeBase =
    path
      .basename(baseName, ext)
      .replace(/[^\w-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 36) || prefix;
  const safeName = `${prefix}-${Date.now()}-${safeBase}${ext}`;
  const repoPath = `public/uploads/contributors/${safeName}`;
  const publicUrl = `/uploads/contributors/${safeName}`;

  if (process.env.NODE_ENV === 'development') {
    const absPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), repoPath);
    await fs.mkdir(path.dirname(absPath), { recursive: true });
    await fs.writeFile(absPath, buffer);
    return publicUrl;
  }

  const githubToken = process.env.GITHUB_TOKEN || '';
  if (githubToken) {
    const ghUrl = `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${encodeURIComponent(repoPath).replace(/%2F/g, '/')}`;
    const ghRes = await fetch(ghUrl, {
      method: 'PUT',
      headers: {
        Authorization: `token ${githubToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `Upload training contributor ${prefix}: ${safeName}`,
        content: cleaned,
      }),
    });
    if (!ghRes.ok) {
      throw new Error('تعذر حفظ الصورة حالياً، يرجى المحاولة لاحقاً.');
    }
    return publicUrl;
  }

  const absPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), repoPath);
  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, buffer);
  return publicUrl;
}

// Simple in-memory rate limiting
const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 8;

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

const VALID_TYPES = new Set(['guide', 'major', 'workshop', 'story', 'general', 'training_contributor']);

const TYPE_LABELS = {
  guide: 'اقتراح دليل',
  major: 'اقتراح تخصص',
  workshop: 'تقديم بث أو ورشة',
  story: 'شارك قصتك',
  general: 'اقتراح منحة أو فكرة عامة',
  training_contributor: 'مساهم في نشر برنامج تدريبي',
};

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

function cleanStr(val, maxLen = 2000) {
  if (val === undefined || val === null) return '';
  return String(val).trim().substring(0, maxLen);
}

export async function POST(req) {
  try {
    const ip =
      req.headers.get('x-forwarded-for') ||
      req.headers.get('x-real-ip') ||
      'unknown';

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'لقد تجاوزت الحد المسموح من الطلبات. يرجى المحاولة لاحقاً.' },
        { status: 429, headers: CORS_HEADERS }
      );
    }

    const body = await req.json();
    const {
      type,
      name,
      email,
      telegram,
      title,
      category,
      details,
      link,
      // Workshop specific
      sessionFormat,
      preferredTime,
      // Story specific
      countryYear,
      majorLevel,
      molimHelped,
      molimHelpDetails,
      advice,
      allowPublish,
      honeypot,
      // Training contributor image uploads
      logoBase64,
      logoFileName,
      proofBase64,
      proofFileName,
    } = body;

    // 1. Honeypot check
    if (honeypot) {
      return NextResponse.json(
        { success: true },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // 2. Type validation
    if (!type || !VALID_TYPES.has(type)) {
      return NextResponse.json(
        { error: 'نوع المشاركة غير صالح.' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const cleanName = cleanStr(name, 150);
    const cleanEmail = cleanStr(email, 200);
    const cleanTelegram = cleanStr(telegram, 100);
    const cleanTitle = cleanStr(title, 250);
    const cleanCategory = cleanStr(category, 150);
    const cleanDetails = cleanStr(details, 4000);
    const cleanLink = cleanStr(link, 500);
    const cleanSessionFormat = cleanStr(sessionFormat, 100);
    const cleanPreferredTime = cleanStr(preferredTime, 200);
    const cleanCountryYear = cleanStr(countryYear, 150);
    const cleanMajorLevel = cleanStr(majorLevel, 150);
    const cleanMolimHelped = cleanStr(molimHelped, 100);
    const cleanMolimHelpDetails = cleanStr(molimHelpDetails, 1500);
    const cleanAdvice = cleanStr(advice, 2000);

    // 3. Per-type validation
    if (!cleanTitle) {
      return NextResponse.json(
        { error: 'يرجى كتابة العنوان المطلوب.' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (!cleanDetails || cleanDetails.length < 10) {
      return NextResponse.json(
        { error: 'يرجى كتابة التفاصيل بوضوح (10 أحرف على الأقل).' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (cleanEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(cleanEmail)) {
        return NextResponse.json(
          { error: 'يرجى إدخال بريد إلكتروني صحيح.' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
    }

    if (type === 'workshop') {
      if (!cleanName) {
        return NextResponse.json(
          { error: 'يرجى كتابة اسمك للتنسيق معك حول البث أو الورشة.' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
      if (!cleanEmail && !cleanTelegram) {
        return NextResponse.json(
          { error: 'يرجى كتابة البريد الإلكتروني أو حساب التليجرام للتواصل معك.' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
    }

    if (type === 'story') {
      if (!cleanName) {
        return NextResponse.json(
          { error: 'يرجى كتابة اسمك أو اللقب الذي تفضل ظهوره.' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
      if (!cleanCountryYear) {
        return NextResponse.json(
          { error: 'يرجى تحديد الدولة وسنة القبول.' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
      if (!cleanMolimHelped) {
        return NextResponse.json(
          { error: 'يرجى الإجابة على سؤال: هل أفادك مُلِم في شيء؟' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
      if (cleanMolimHelped === 'yes' && !cleanMolimHelpDetails) {
        return NextResponse.json(
          { error: 'يرجى كتابة كيف أفادك مُلِم.' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
      if (!allowPublish) {
        return NextResponse.json(
          { error: 'يرجى تأكيد الموافقة على نشر قصتك لإلهام الطلاب.' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
    }

    let finalDetails = cleanDetails;
    if (type === 'training_contributor') {
      if (!cleanName) {
        return NextResponse.json(
          { error: 'يرجى كتابة اسمك أو اسم القناة / المبادرة.' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
      if (!proofBase64) {
        return NextResponse.json(
          { error: 'يرجى إرفاق لقطة شاشة تثبت مساهمتك في نشر البرنامج.' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
      try {
        const proofUrl = await saveContributorImage(proofBase64, proofFileName || 'proof.jpg', 'proof');
        const logoUrl = logoBase64
          ? await saveContributorImage(logoBase64, logoFileName || 'logo.jpg', 'logo')
          : '';
        const imageLines = [
          logoUrl ? `صورة الشعار: ${logoUrl}` : '',
          proofUrl ? `إثبات المساهمة: ${proofUrl}` : '',
        ].filter(Boolean);
        if (imageLines.length > 0) {
          finalDetails = `${cleanDetails}\n\n${imageLines.join('\n')}`;
        }
      } catch (uploadErr) {
        return NextResponse.json(
          { error: uploadErr?.message || 'تعذر رفع الصور المرفقة.' },
          { status: 400, headers: CORS_HEADERS }
        );
      }
    }

    // 4. Persist to Supabase contribute_submissions (for Master Dashboard Inbox)
    let savedToSupabase = false;
    try {
      const sb = getSupabase();
      const { error: sbError } = await sb.from('contribute_submissions').insert({
        type,
        type_label: TYPE_LABELS[type],
        title: cleanTitle,
        category: cleanCategory,
        details: finalDetails,
        name: cleanName || 'غير مذكور',
        email: cleanEmail,
        telegram: cleanTelegram,
        link: cleanLink,
        session_format: cleanSessionFormat,
        preferred_time: cleanPreferredTime,
        country_year: cleanCountryYear,
        major_level: cleanMajorLevel,
        molim_helped: cleanMolimHelped,
        molim_help_details: cleanMolimHelpDetails,
        advice: cleanAdvice,
        allow_publish: Boolean(allowPublish),
        status: 'pending',
      });
      if (sbError) {
        console.error('[Contribute] Supabase insert error:', sbError);
      } else {
        savedToSupabase = true;
      }
    } catch (sbErr) {
      console.error('[Contribute] Supabase error:', sbErr?.message || sbErr);
    }

    // 5. Optional Airtable persistence when configured
    const airtableToken =
      process.env.AIRTABLE_CONTRIBUTE_TOKEN || process.env.AIRTABLE_APPLY_TOKEN;
    const baseId =
      process.env.AIRTABLE_CONTRIBUTE_BASE_ID || process.env.AIRTABLE_APPLY_BASE_ID;
    const tableName = process.env.AIRTABLE_CONTRIBUTE_TABLE_NAME;

    const molimHelpedLabel =
      cleanMolimHelped === 'yes'
        ? 'نعم'
        : cleanMolimHelped === 'no'
          ? 'لا، لم أستفد من مُلِم'
          : cleanMolimHelped === 'before_molim'
            ? 'انقبلت قبل وجود مُلِم'
            : '';

    let savedToAirtable = false;
    if (airtableToken && baseId && tableName) {
      const extraMeta = [
        cleanSessionFormat ? `نوع الجلسة: ${cleanSessionFormat}` : '',
        cleanPreferredTime ? `التوقيت المقترح: ${cleanPreferredTime}` : '',
        cleanCountryYear ? `الدولة وسنة القبول: ${cleanCountryYear}` : '',
        cleanMajorLevel ? `التخصص والمرحلة: ${cleanMajorLevel}` : '',
        molimHelpedLabel ? `هل أفادك مُلِم: ${molimHelpedLabel}` : '',
        cleanMolimHelpDetails ? `كيف أفادك مُلِم: ${cleanMolimHelpDetails}` : '',
        cleanAdvice ? `نصيحة للمتقدمين: ${cleanAdvice}` : '',
        cleanLink ? `رابط مرجعي: ${cleanLink}` : '',
        type === 'story' ? `الموافقة على النشر: ${allowPublish ? 'نعم' : 'لا'}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const airtableFields = {
        'نوع المشاركة': TYPE_LABELS[type],
        'العنوان': cleanTitle,
        'التصنيف / المسار': cleanCategory,
        'التفاصيل': cleanDetails,
        'الاسم': cleanName || 'غير مذكور',
        'البريد الإلكتروني': cleanEmail,
        'حساب التليجرام': cleanTelegram,
        'معلومات إضافية': extraMeta,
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
        console.error('Airtable Contribute API Error:', errorData);
      } else {
        savedToAirtable = true;
      }
    }

    if (!savedToSupabase && !savedToAirtable) {
      return NextResponse.json(
        { error: 'تعذر حفظ المشاركة حالياً، يرجى المحاولة لاحقاً.' },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true },
      { headers: CORS_HEADERS }
    );
  } catch (error) {
    console.error('Contribute API Error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ غير متوقع، يرجى المحاولة لاحقاً.' },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
