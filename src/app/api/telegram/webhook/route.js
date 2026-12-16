import {
  MAX_MESSAGE_LENGTH,
  generateLlamamText,
  hasAnyProviderKey,
  normalizeArabic,
} from '../../../../lib/llamamEngine';

export const maxDuration = 60;
export const runtime = 'nodejs';

const SITE_BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://molim.team';
const MOLIM_TELEGRAM_CHANNEL_URL = 'https://t.me/Molim_Grants';

const MULIMM_INLINE_KEYBOARD = {
  inline_keyboard: [
    [{ text: '📢 قناة مُلم للمنح الدراسية', url: MOLIM_TELEGRAM_CHANNEL_URL }],
    [{ text: '🌐 تصفح المنح', url: `${SITE_BASE_URL}/scholarships` }],
  ],
};

// ─── Rate Limiting (حماية الرصيد في القروبات العامة) ─────────────────────────
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 دقائق
const USER_MAX_REQUESTS = 6; // 6 أسئلة لكل عضو كل 10 دقائق
const GROUP_MAX_REQUESTS = 25; // 25 سؤالاً لكل قروب كل 10 دقائق
const userRateMap = new Map();
const groupRateMap = new Map();
let lastRateCleanup = Date.now();

function checkRateLimit(map, key, maxRequests) {
  const now = Date.now();
  if (now - lastRateCleanup > RATE_WINDOW_MS) {
    lastRateCleanup = now;
    for (const [k, rec] of userRateMap.entries()) {
      if (now - rec.startTime > RATE_WINDOW_MS) userRateMap.delete(k);
    }
    for (const [k, rec] of groupRateMap.entries()) {
      if (now - rec.startTime > RATE_WINDOW_MS) groupRateMap.delete(k);
    }
  }

  const record = map.get(key) || { count: 0, startTime: now };
  if (now - record.startTime > RATE_WINDOW_MS) {
    record.count = 1;
    record.startTime = now;
    map.set(key, record);
    return { allowed: true };
  }

  record.count++;
  map.set(key, record);
  return { allowed: record.count <= maxRequests };
}

let cachedBotInfo = null;

async function getBotInfo(token) {
  if (cachedBotInfo) return cachedBotInfo;

  if (process.env.TELEGRAM_BOT_USERNAME) {
    cachedBotInfo = {
      id: null,
      username: process.env.TELEGRAM_BOT_USERNAME.replace(/^@/, '').toLowerCase(),
    };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    const data = await res.json();
    if (data.ok && data.result) {
      cachedBotInfo = {
        id: data.result.id,
        username: (data.result.username || '').toLowerCase(),
      };
    }
  } catch (err) {
    console.error('Telegram getMe failed:', err);
  }

  return cachedBotInfo || { id: null, username: '' };
}

async function telegramApi(token, method, payload) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

function isBotMentioned(message, text, botUsername) {
  if (!botUsername) return false;
  const target = `@${botUsername}`;
  if (text.toLowerCase().includes(target)) return true;

  const entities = message.entities || message.caption_entities || [];
  return entities.some((e) => {
    if (e.type !== 'mention') return false;
    const mentionText = text.slice(e.offset, e.offset + e.length).toLowerCase();
    return mentionText === target;
  });
}

function isReplyToBot(message, botInfo) {
  const replyFrom = message.reply_to_message?.from;
  if (!replyFrom || !replyFrom.is_bot) return false;
  if (botInfo.id && replyFrom.id === botInfo.id) return true;
  if (botInfo.username && replyFrom.username?.toLowerCase() === botInfo.username) {
    return true;
  }
  return false;
}

/**
 * Checks if the group message mentions one of the wake names
 * (لمام، ملم، ذكاء ملم، لمّا) AND looks like a question or request.
 */
function matchesWakeWordAndQuestion(rawText) {
  const withoutDiacritics = rawText.replace(/[\u064B-\u0652\u0670]/g, '');
  const normalized = normalizeArabic(rawText);

  const hasExactShaddaLamma = /(?:^|[\s،.؟?!])لمّا(?=$|[\s،.؟?!:])/.test(rawText);
  const hasWakeWord =
    hasExactShaddaLamma ||
    /(?:^|[\s،.؟?!])(?:لمام|اللمام|يا\s*لمام|يالمام|ملم|بملم|لملم|يا\s*ملم|ياملم|ذكاء\s+ملم|يا\s*لما)(?=$|[\s،.؟?!:])/.test(
      normalized
    ) ||
    /(?:^|[\s،.؟?!])(?:لمام|مُلم|ملم|ذكاء\s+مُلم|ذكاء\s+ملم)(?=$|[\s،.؟?!:])/.test(
      withoutDiacritics
    );

  if (!hasWakeWord) return false;

  // استبعاد رسائل الشكر أو المدح العابرة إذا لم تحتوِ على سؤال أو طلب
  const hasQuestionMark = /[؟?]/.test(rawText);
  const questionOrRequestPattern =
    /(?:كيف|ايش|وش|شنو|شو|ما\s+هو|ما\s+هي|ماهو|ماهي|هل|متى|وين|اين|ليش|لماذا|كم|ابغى|ابي|اريد|احتاج|ممكن|تقدر|ساعدني|ساعدنا|اشرح|وضح|عرفني|رابط|شروط|تقديم|تسجيل|منحه|منح|تخصص|سيره|خطاب|ايلتس|توفل|اختبار|ielts|toefl|sat|csca|cv)/i;

  if (hasQuestionMark || questionOrRequestPattern.test(normalized)) {
    return true;
  }

  // إذا كانت موجهة بالنداء المباشر "يا لمام ..." أو "يا ملم ..." وليست مجرد شكر
  const praiseOnlyPattern =
    /^(?:شكرا|شكراً|يعطيك\s+العافيه|ما\s+قصرت|جزاك\s+الله\s+خير|تسلم|الله\s+يسعدك|رهيب|ممتاز|كفو|مشكور)\b/;
  const strippedWake = normalized
    .replace(/(?:يا\s*)?(?:لمام|ملم|لما|ذكاء\s+ملم)/g, '')
    .trim();

  if (!strippedWake || praiseOnlyPattern.test(strippedWake)) {
    return false;
  }

  return /(?:^|[\s،])يا\s*(?:لمام|ملم|لما)\b/.test(normalized);
}

function shouldRespondInGroup(message, text, botInfo) {
  if (!text.trim()) return false;
  if (message.chat?.type === 'private') return false;

  if (isReplyToBot(message, botInfo)) return true;
  if (isBotMentioned(message, text, botInfo.username)) return true;

  return matchesWakeWordAndQuestion(text);
}

const PRIVATE_CHAT_AUTO_REPLY =
  'أهلاً بك! أنا **لمام**، المساعد الذكي لمنصة مُلم.\n\n' +
  'عذراً، أنا **لا أرد على الاستفسارات في المحادثات الخاصة**، وأعمل فقط داخل قروبات منصة مُلم على تيليجرام.\n\n' +
  'لطرح سؤالك في القروب:\n' +
  '• اذكر كلمة **لمام** أو **ملم** أو **ذكاء ملم** أو **لمّا** مع سؤالك\n' +
  '• أو اعمل لي منشن `@` أو رد (Reply) على رسالتي\n\n' +
  'كما يمكنك استخدام لمام مباشرة عبر الموقع:\nhttps://molim.team';

const GROUP_HELP_REPLY =
  'أهلاً بكم! أنا **لمام**، المساعد الذكي لمنصة مُلم.\n\n' +
  'أجيب عن استفساراتكم في القروب حول المنح الدراسية، شروط التقديم، السيرة الذاتية، خطاب النية، واختبارات اللغة (IELTS / TOEFL / SAT / CSCA).\n\n' +
  'لطرح سؤال في القروب:\n' +
  '• اذكر **لمام** أو **ملم** أو **ذكاء ملم** أو **لمّا** ضمن سؤالك\n' +
  '• أو اعمل لي منشن `@` أو رد (Reply) على رسالتي';

function formatForTelegram(replyText) {
  // تحويل الروابط النسبية مثل [صفحة المنح](/scholarships) إلى روابط كاملة
  return replyText.replace(/\[([^\]]+)\]\((\/[^)]*)\)/g, (_, label, path) => {
    return `[${label}](${SITE_BASE_URL}${path})`;
  });
}

function splitTelegramMessage(text, maxLen = 4000) {
  if (text.length <= maxLen) return [text];
  const chunks = [];
  let remaining = text;

  while (remaining.length > maxLen) {
    let splitAt = remaining.lastIndexOf('\n', maxLen);
    if (splitAt < maxLen * 0.5) {
      splitAt = remaining.lastIndexOf(' ', maxLen);
    }
    if (splitAt <= 0) splitAt = maxLen;
    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

async function sendTelegramReply(
  token,
  chatId,
  text,
  replyToMessageId,
  messageThreadId = null,
  includeButtons = true
) {
  const chunks = splitTelegramMessage(text);
  for (let i = 0; i < chunks.length; i++) {
    const isLast = i === chunks.length - 1;
    const basePayload = {
      chat_id: chatId,
      text: chunks[i],
      disable_web_page_preview: true,
      ...(messageThreadId ? { message_thread_id: messageThreadId } : {}),
      ...(i === 0 && replyToMessageId ? { reply_to_message_id: replyToMessageId } : {}),
      ...(includeButtons && isLast ? { reply_markup: MULIMM_INLINE_KEYBOARD } : {}),
    };

    const res = await telegramApi(token, 'sendMessage', {
      ...basePayload,
      parse_mode: 'Markdown',
    });
    // إذا فشل تنسيق Markdown بسبب رموز غير مغلقة، أعد الإرسال كنص عادي
    if (!res.ok) {
      await telegramApi(token, 'sendMessage', basePayload);
    }
  }
}

export async function POST(req) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;

  if (webhookSecret) {
    const incomingSecret = req.headers.get('x-telegram-bot-api-secret-token');
    if (incomingSecret !== webhookSecret) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  if (!token || !hasAnyProviderKey()) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing bot or AI keys' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const update = await req.json();
    const message = update?.message;

    if (!message || message.from?.is_bot) {
      return Response.json({ ok: true });
    }

    const chatId = message.chat?.id;
    const threadId = message.message_thread_id || null;
    const rawText = (message.text || message.caption || '').trim();
    if (!chatId || !rawText) {
      return Response.json({ ok: true });
    }

    const botInfo = await getBotInfo(token);

    // المحادثات الخاصة: رد تلقائي ثابت بدون تشغيل الذكاء الاصطناعي
    if (message.chat?.type === 'private') {
      await sendTelegramReply(token, chatId, PRIVATE_CHAT_AUTO_REPLY, null);
      return Response.json({ ok: true });
    }

    // أوامر /start و /help في القروبات (عند توجيهها للبوت فقط)
    if (/^\/(start|help)(?:@\S+)?$/i.test(rawText)) {
      if (isBotMentioned(message, rawText, botInfo.username)) {
        await sendTelegramReply(token, chatId, GROUP_HELP_REPLY, message.message_id, threadId);
      }
      return Response.json({ ok: true });
    }

    if (!shouldRespondInGroup(message, rawText, botInfo)) {
      return Response.json({ ok: true });
    }

    const cleanedText = botInfo.username
      ? rawText.replace(new RegExp(`@${botInfo.username}`, 'gi'), '').trim()
      : rawText;

    if (!cleanedText) {
      await sendTelegramReply(
        token,
        chatId,
        'أهلاً! تفضل بسؤالك عن المنح الدراسية أو منصة مُلم وسأساعدك فوراً.',
        message.message_id,
        threadId
      );
      return Response.json({ ok: true });
    }

    if (cleanedText.length > MAX_MESSAGE_LENGTH) {
      await sendTelegramReply(
        token,
        chatId,
        'الرسالة طويلة جداً، يرجى اختصار سؤالك (الحد الأقصى 2000 حرف).',
        message.message_id,
        threadId,
        false
      );
      return Response.json({ ok: true });
    }

    // فحص حدود الاستخدام لكل عضو ولكل قروب
    const userId = message.from?.id;
    if (userId) {
      const userCheck = checkRateLimit(userRateMap, `${chatId}:${userId}`, USER_MAX_REQUESTS);
      if (!userCheck.allowed) {
        await sendTelegramReply(
          token,
          chatId,
          'عذراً، لقد وصلت للحد المؤقت للأسئلة (6 أسئلة كل 10 دقائق). يرجى المحاولة بعد قليل أو تصفح الموقع مباشرة.',
          message.message_id,
          threadId,
          true
        );
        return Response.json({ ok: true });
      }
    }

    const groupCheck = checkRateLimit(groupRateMap, String(chatId), GROUP_MAX_REQUESTS);
    if (!groupCheck.allowed) {
      return Response.json({ ok: true });
    }

    // إظهار حالة "يكتب..." في تيليجرام
    await telegramApi(token, 'sendChatAction', {
      chat_id: chatId,
      action: 'typing',
      ...(threadId ? { message_thread_id: threadId } : {}),
    });

    const history = [];
    if (isReplyToBot(message, botInfo) && message.reply_to_message?.text) {
      history.push({ role: 'assistant', content: message.reply_to_message.text });
    }
    history.push({ role: 'user', content: cleanedText });

    const aiReply = await generateLlamamText({ history, forTelegram: true });
    const formattedReply = formatForTelegram(
      aiReply || 'عذراً، لم أتمكن من توليد إجابة مناسبة الآن. حاول إعادة صياغة سؤالك.'
    );

    await sendTelegramReply(
      token,
      chatId,
      formattedReply,
      message.chat?.type !== 'private' ? message.message_id : null,
      threadId
    );

    return Response.json({ ok: true });
  } catch (error) {
    console.error('Telegram webhook error:', error);
    return Response.json({ ok: true });
  }
}

export async function GET() {
  return Response.json({ ok: true, service: 'Llamam Telegram Webhook' });
}
