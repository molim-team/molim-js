import {
  MAX_MESSAGE_LENGTH,
  generateLlamamText,
  hasAnyProviderKey,
  invalidateChannelPostsCache,
  normalizeArabic,
} from '../../../../lib/llamamEngine';
import { getSupabase } from '../../../../lib/supabase';

const TRAINING_CHANNELS = [
  { id: '-1003591470197', username: 'molim_grants', displayUsername: 'Molim_Grants' },
  { id: '-1003979805353', username: 'molim_team', displayUsername: 'Molim_Team' },
];

function matchTrainingChannel(chat) {
  if (!chat) return null;
  const chatIdStr = chat.id !== undefined && chat.id !== null ? String(chat.id) : '';
  const chatUser = (chat.username || '').toLowerCase();
  return (
    TRAINING_CHANNELS.find(
      (ch) => (chatIdStr && ch.id === chatIdStr) || (chatUser && ch.username === chatUser)
    ) || null
  );
}

export const maxDuration = 60;
export const runtime = 'nodejs';

const SITE_BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://molim.team';
const MOLIM_TELEGRAM_CHANNEL_URL = 'https://t.me/Molim_Grants';

const OFFICIAL_GROUPS_REGISTRY = [
  {
    id: '-1001897145789',
    username: 'molim_scholarships',
    label: 'مناقشة المنح الدراسية',
    buttonText: '💬 مناقشة المنح الدراسية',
    url: 'https://t.me/Molim_Scholarships',
  },
  {
    id: '-1003403175614',
    username: 'molim_turkiye',
    label: 'مناقشة المنحة التركية 🇹🇷',
    buttonText: '🇹🇷 مناقشة المنحة التركية',
    url: 'https://t.me/Molim_Turkiye',
  },
];

const MULIMM_INLINE_KEYBOARD = {
  inline_keyboard: [
    [{ text: '📢 قناة مُلم للمنح الدراسية', url: MOLIM_TELEGRAM_CHANNEL_URL }],
    [{ text: '🌐 تصفح المنح', url: `${SITE_BASE_URL}/scholarships` }],
  ],
};

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getAllowedGroupsConfig() {
  const raw = process.env.TELEGRAM_ALLOWED_CHAT_IDS?.trim();
  const allowedIds = new Set();
  const allowedUsernames = new Set();
  const displayGroups = [];
  const seenUrls = new Set();

  const addDisplayGroup = (group) => {
    if (!group?.url || seenUrls.has(group.url)) return;
    seenUrls.add(group.url);
    displayGroups.push({
      label: group.label,
      buttonText: group.buttonText,
      url: group.url,
    });
  };

  if (!raw) {
    for (const g of OFFICIAL_GROUPS_REGISTRY) {
      allowedIds.add(g.id);
      allowedUsernames.add(g.username);
      addDisplayGroup(g);
    }
    return { allowedIds, allowedUsernames, displayGroups };
  }

  const tokens = raw
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  for (const token of tokens) {
    const tMeMatch = token.match(/^(?:https?:\/\/)?t\.me\/([A-Za-z0-9_]+)\/?$/i);
    const normalizedUsername = tMeMatch
      ? tMeMatch[1]
      : token.startsWith('@')
      ? token.slice(1)
      : null;

    if (normalizedUsername) {
      const lower = normalizedUsername.toLowerCase();
      allowedUsernames.add(lower);
      const known = OFFICIAL_GROUPS_REGISTRY.find((g) => g.username === lower);
      if (known) {
        allowedIds.add(known.id);
        addDisplayGroup(known);
      } else {
        addDisplayGroup({
          label: `@${normalizedUsername}`,
          buttonText: `💬 @${normalizedUsername}`,
          url: `https://t.me/${normalizedUsername}`,
        });
      }
      continue;
    }

    if (/^-?\d+$/.test(token)) {
      allowedIds.add(token);
      const known = OFFICIAL_GROUPS_REGISTRY.find((g) => g.id === token);
      if (known) {
        allowedUsernames.add(known.username);
        addDisplayGroup(known);
      }
    }
  }

  if (displayGroups.length === 0) {
    for (const g of OFFICIAL_GROUPS_REGISTRY) {
      addDisplayGroup(g);
    }
  }

  return { allowedIds, allowedUsernames, displayGroups };
}

function isAllowedGroup(chat, config) {
  if (!chat) return false;
  const chatIdStr = chat.id !== undefined && chat.id !== null ? String(chat.id) : '';
  if (chatIdStr && config.allowedIds.has(chatIdStr)) return true;
  if (chat.username && config.allowedUsernames.has(chat.username.toLowerCase())) {
    return true;
  }
  return false;
}

// ─── Rate Limiting (حماية الرصيد في القروبات العامة) ─────────────────────────
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 دقائق
const USER_MAX_REQUESTS = 6; // 6 أسئلة لكل عضو كل 10 دقائق
const GROUP_MAX_REQUESTS = 25; // 25 سؤالاً لكل قروب كل 10 دقائق
const UNAUTHORIZED_COOLDOWN_MS = 60 * 1000; // دقيقة بين ردود التحويل لكل قروب غير رسمي
const userRateMap = new Map();
const groupRateMap = new Map();
const unauthorizedCooldownMap = new Map();
let lastRateCleanup = Date.now();

function canSendUnauthorizedReply(chatKey) {
  const now = Date.now();
  if (unauthorizedCooldownMap.size > 500) {
    for (const [k, ts] of unauthorizedCooldownMap.entries()) {
      if (now - ts > UNAUTHORIZED_COOLDOWN_MS) unauthorizedCooldownMap.delete(k);
    }
  }
  const lastSent = unauthorizedCooldownMap.get(chatKey) || 0;
  if (now - lastSent < UNAUTHORIZED_COOLDOWN_MS) return false;
  unauthorizedCooldownMap.set(chatKey, now);
  return true;
}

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

function buildAllowedGroupsLines(displayGroups) {
  return displayGroups
    .map((g) => `• ${escapeHtml(g.label)}: ${g.url}`)
    .join('\n');
}

function buildOfficialGroupsKeyboard(displayGroups) {
  const groupRows = displayGroups.map((g) => [{ text: g.buttonText, url: g.url }]);
  return {
    inline_keyboard: [
      ...groupRows,
      [
        { text: '📢 قناة مُلم للمنح', url: MOLIM_TELEGRAM_CHANNEL_URL },
        { text: '🌐 موقع مُلم', url: SITE_BASE_URL },
      ],
    ],
  };
}

function buildPrivateChatReply(displayGroups) {
  return (
    'أهلاً بك! أنا <b>لمام</b>، المساعد الذكي لمنصة مُلم 🎓\n\n' +
    'عذراً، أنا <b>لا أرد على الاستفسارات في المحادثات الخاصة</b>، وأعمل فقط داخل القروبات الرسمية لمنصة مُلم على تيليجرام.\n\n' +
    'انضم إلينا في قروباتنا الرسمية لطرح سؤالك:\n' +
    `${buildAllowedGroupsLines(displayGroups)}\n\n` +
    'لطرح سؤالك داخل القروب:\n' +
    '• اذكر كلمة <b>لمام</b> أو <b>ملم</b> أو <b>ذكاء ملم</b> مع سؤالك\n' +
    '• أو اعمل لي منشن <code>@</code> أو رد (Reply) على رسالتي\n\n' +
    `كما يمكنك استخدام لمام مباشرة عبر الموقع:\n${SITE_BASE_URL}`
  );
}

function buildUnauthorizedGroupReply(displayGroups) {
  return (
    'أهلاً بكم! أنا <b>لمام</b>، المساعد الذكي لمنصة مُلم 🎓\n\n' +
    'عذراً، أنا <b>لا أرد على الاستفسارات في هذا القروب</b>، وأعمل حصرياً داخل القروبات الرسمية لمنصة مُلم فقط.\n\n' +
    'للاستفادة من لمام وطرح أسئلتك حول المنح الدراسية، انضم إلينا في قروباتنا الرسمية:\n' +
    `${buildAllowedGroupsLines(displayGroups)}\n\n` +
    `كما يمكنك التحدث معي مباشرة عبر الموقع:\n${SITE_BASE_URL}`
  );
}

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
  includeButtons = true,
  customKeyboard = null,
  parseMode = 'Markdown'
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
      ...(includeButtons && isLast
        ? { reply_markup: customKeyboard || MULIMM_INLINE_KEYBOARD }
        : {}),
    };

    if (!parseMode) {
      await telegramApi(token, 'sendMessage', basePayload);
      continue;
    }

    const res = await telegramApi(token, 'sendMessage', {
      ...basePayload,
      parse_mode: parseMode,
    });
    // إذا فشل تنسيق Markdown/HTML بسبب رموز غير مغلقة، أعد الإرسال كنص عادي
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

    // أرشفة منشورات قنوات مُلم الرسمية تلقائياً في Supabase دون إرسال أي رد للقناة
    const channelPost = update?.channel_post || update?.edited_channel_post;
    if (channelPost) {
      const matchedChannel = matchTrainingChannel(channelPost.chat);
      const postText = (channelPost.text || channelPost.caption || '').trim();
      if (matchedChannel && postText.length >= 15 && channelPost.message_id) {
        try {
          const sb = getSupabase();
          const usernameForUrl = channelPost.chat?.username || matchedChannel.displayUsername;
          const publishedAt = channelPost.date
            ? new Date(channelPost.date * 1000).toISOString()
            : new Date().toISOString();

          const { error: upsertErr } = await sb.from('llamam_channel_posts').upsert(
            {
              channel_id: String(channelPost.chat?.id || matchedChannel.id),
              channel_username: usernameForUrl,
              message_id: Number(channelPost.message_id),
              text: postText,
              url: `https://t.me/${usernameForUrl}/${channelPost.message_id}`,
              published_at: publishedAt,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'channel_username,message_id' }
          );

          if (upsertErr) {
            console.error('Supabase llamam_channel_posts upsert error:', upsertErr.message);
          } else {
            invalidateChannelPostsCache();
          }
        } catch (dbErr) {
          console.error('Channel post archive error:', dbErr);
        }
      }
      return Response.json({ ok: true });
    }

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
    const groupsConfig = getAllowedGroupsConfig();

    // المحادثات الخاصة: رد تلقائي ثابت مع روابط القروبات الرسمية بدون تشغيل الذكاء الاصطناعي
    if (message.chat?.type === 'private') {
      await sendTelegramReply(
        token,
        chatId,
        buildPrivateChatReply(groupsConfig.displayGroups),
        null,
        null,
        true,
        buildOfficialGroupsKeyboard(groupsConfig.displayGroups),
        'HTML'
      );
      return Response.json({ ok: true });
    }

    // القروبات خارج القائمة الرسمية: البقاء في القروب والرد برسالة توجيهية دعائية عند التنبيه فقط
    if (!isAllowedGroup(message.chat, groupsConfig)) {
      const isHelpCmd =
        /^\/(start|help)(?:@\S+)?$/i.test(rawText) &&
        isBotMentioned(message, rawText, botInfo.username);
      const triggered = isHelpCmd || shouldRespondInGroup(message, rawText, botInfo);
      if (triggered && canSendUnauthorizedReply(String(chatId))) {
        await sendTelegramReply(
          token,
          chatId,
          buildUnauthorizedGroupReply(groupsConfig.displayGroups),
          message.message_id,
          threadId,
          true,
          buildOfficialGroupsKeyboard(groupsConfig.displayGroups),
          'HTML'
        );
      }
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
