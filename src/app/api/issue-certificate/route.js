import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabase } from '@/lib/supabase';
import { issueCertificateCore } from '@/lib/issueCertificate';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const supabase = {
  from: (...args) => getSupabase().from(...args),
};

const ADMIN_TOKEN = process.env.CERT_ADMIN_TOKEN;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': 'https://molim.team',
};

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': 'https://molim.team',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

export async function POST(request) {
  try {
    // ── التنظيف الاحتمالي لجدول تقييد الطلبات (5% من الطلبات) ──
    if (Math.random() < 0.05) {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      supabase.from('rate_limits').delete().lt('created_at', oneHourAgo).then();
    }

    // ── تقييد الطلبات (Rate Limiting) ──
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();

    await supabase.from('rate_limits').insert([{ ip }]);

    const { count, error: rlError } = await supabase
      .from('rate_limits')
      .select('*', { count: 'exact', head: true })
      .eq('ip', ip)
      .gte('created_at', tenMinutesAgo);

    if (!rlError && count > 5) {
      return NextResponse.json(
        { error: 'تم تجاوز الحد المسموح. يرجى المحاولة بعد 10 دقائق.' },
        { status: 429, headers: CORS_HEADERS }
      );
    }

    // ── التحقق من التوكن (آمن زمنياً) ──
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '').trim() || '';

    if (!ADMIN_TOKEN) {
      return NextResponse.json({ error: 'السيرفر غير مهيأ.' }, { status: 500, headers: CORS_HEADERS });
    }

    let isAuthorized = false;
    if (token.length === ADMIN_TOKEN.length) {
      isAuthorized = crypto.timingSafeEqual(Buffer.from(token), Buffer.from(ADMIN_TOKEN));
    }

    if (!isAuthorized) {
      return NextResponse.json(
        { error: 'غير مصرح. التوكن غير صحيح.' },
        { status: 401, headers: CORS_HEADERS }
      );
    }

    const body = await request.json();
    const { status, payload } = await issueCertificateCore(body);
    return NextResponse.json(payload, { status, headers: CORS_HEADERS });
  } catch (error) {
    console.error('[issue-certificate] Error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء معالجة الشهادة.' },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
