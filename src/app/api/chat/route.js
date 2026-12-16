import {
  MAX_MESSAGE_LENGTH,
  MAX_HISTORY_MESSAGES,
  buildLlamamSystemPrompt,
  hasAnyProviderKey,
  streamLlamamResponse,
} from '../../../lib/llamamEngine';

export const maxDuration = 60;
export const runtime = 'nodejs';

// ─── Rate Limiting & Message Limits ────────────────────────────────────────────
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const RATE_LIMIT_CLEANUP_INTERVAL_MS = 5 * 60_000; // تنظيف كل 5 دقايق

const messageLimitMap = new Map();
const MSG_LIMIT_WINDOW_MS = 60 * 60 * 1000; // ساعة واحدة
const MSG_LIMIT_MAX_REQUESTS = 30; // 30 رسالة في الساعة لكل IP

let lastCleanup = Date.now();

function cleanupMaps() {
  const now = Date.now();
  if (now - lastCleanup < RATE_LIMIT_CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [ip, record] of rateLimitMap.entries()) {
    if (now - record.startTime > RATE_LIMIT_WINDOW_MS) {
      rateLimitMap.delete(ip);
    }
  }
  for (const [ip, record] of messageLimitMap.entries()) {
    if (now - record.startTime > MSG_LIMIT_WINDOW_MS) {
      messageLimitMap.delete(ip);
    }
  }
}

// ─── CORS ────────────────────────────────────────────────────────────────────
const ALLOWED_ORIGINS = [
  'https://molim.team',
  'https://www.molim.team',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  ...(process.env.NEXT_PUBLIC_SITE_URL ? [process.env.NEXT_PUBLIC_SITE_URL] : []),
];

function getCorsHeaders(origin) {
  const isAllowed = ALLOWED_ORIGINS.includes(origin);
  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : 'https://molim.team',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

// ─── Handlers ────────────────────────────────────────────────────────────────
export async function POST(req) {
  const origin = req.headers.get('origin') || '';
  const corsHeaders = getCorsHeaders(origin);

  // رفض أي طلب مفيهوش Origin ضمن القائمة المسموحة (بما فيها الفاضي/الغائب)
  if (!ALLOWED_ORIGINS.includes(origin)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 403,
      headers: corsHeaders,
    });
  }

  if (!hasAnyProviderKey()) {
    return new Response(
      JSON.stringify({
        error: 'خدمة لمام غير مربوطة بمفتاح API بعد. أضف GROQ_API_KEY أو NVIDIA_API_KEY أو GEMINI_API_KEY المجاني في ملف البيئة.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }

  // Rate limiting & Message limiting مع تنظيف دوري
  cleanupMaps();
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (ip !== 'unknown') {
    const now = Date.now();

    // 1. فحص طلبات الشبكة السريعة (DDoS/Spam)
    const rateRecord = rateLimitMap.get(ip) || { count: 0, startTime: now };
    if (now - rateRecord.startTime > RATE_LIMIT_WINDOW_MS) {
      rateRecord.count = 1;
      rateRecord.startTime = now;
    } else {
      rateRecord.count++;
      if (rateRecord.count > RATE_LIMIT_MAX_REQUESTS) {
        return new Response(
          JSON.stringify({ error: 'الرجاء الانتظار قليلاً' }),
          { status: 429, headers: corsHeaders }
        );
      }
    }
    rateLimitMap.set(ip, rateRecord);

    // 2. فحص عدد الرسائل الكلي خلال ساعة
    const msgRecord = messageLimitMap.get(ip) || { count: 0, startTime: now };
    if (now - msgRecord.startTime > MSG_LIMIT_WINDOW_MS) {
      msgRecord.count = 1;
      msgRecord.startTime = now;
    } else {
      msgRecord.count++;
      if (msgRecord.count > MSG_LIMIT_MAX_REQUESTS) {
        return new Response(
          JSON.stringify({ error: 'عذراً، لقد تجاوزت الحد الأقصى للرسائل المسموح بها حالياً. يرجى المحاولة بعد ساعة.' }),
          { status: 429, headers: corsHeaders }
        );
      }
    }
    messageLimitMap.set(ip, msgRecord);
  }

  try {
    const { history } = await req.json();

    if (!history || !Array.isArray(history) || history.length === 0) {
      return new Response(JSON.stringify({ error: 'بيانات غير صالحة' }), {
        status: 400,
        headers: corsHeaders,
      });
    }

    // حد عدد الرسائل في الـ history: آخر MAX_HISTORY_MESSAGES فقط
    const trimmedHistory =
      history.length > MAX_HISTORY_MESSAGES
        ? history.slice(history.length - MAX_HISTORY_MESSAGES)
        : history;

    // فحص حد طول الرسالة الأخيرة (رسالة المستخدم الحالية)
    const lastUserMsg = [...trimmedHistory].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      const textContent =
        typeof lastUserMsg.content === 'string'
          ? lastUserMsg.content
          : Array.isArray(lastUserMsg.content)
          ? lastUserMsg.content.find((p) => p.type === 'text')?.text || ''
          : '';
      if (textContent.length > MAX_MESSAGE_LENGTH) {
        return new Response(
          JSON.stringify({ error: 'الرسالة طويلة جداً، يرجى تقصيرها (الحد الأقصى 2000 حرف).' }),
          { status: 400, headers: corsHeaders }
        );
      }
    }

    // كشف هل فيه صورة في آخر رسالة مستخدم
    let hasImage = false;
    if (lastUserMsg && Array.isArray(lastUserMsg.content)) {
      hasImage = lastUserMsg.content.some((p) => p.type === 'image_url');
    }

    // بحث RAG في بيانات المنح والأسئلة الشائعة بناءً على نص السؤال
    const userQueryText =
      typeof lastUserMsg?.content === 'string'
        ? lastUserMsg.content
        : Array.isArray(lastUserMsg?.content)
        ? lastUserMsg.content.find((p) => p.type === 'text')?.text || ''
        : '';

    const systemPrompt = await buildLlamamSystemPrompt(userQueryText, { forTelegram: false });
    const { stream, lastError } = await streamLlamamResponse({
      trimmedHistory,
      systemPrompt,
      hasImage,
    });

    if (!stream) {
      return new Response(
        JSON.stringify({ error: 'خطأ في الاتصال بخدمة الذكاء الاصطناعي', details: lastError?.message }),
        { status: 502, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        ...corsHeaders,
      },
    });
  } catch (error) {
    console.error('Server error:', error);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: corsHeaders,
    });
  }
}

export async function OPTIONS(req) {
  const origin = req.headers.get('origin') || '';
  const corsHeaders = getCorsHeaders(origin);
  return new Response(null, { status: 200, headers: corsHeaders });
}
