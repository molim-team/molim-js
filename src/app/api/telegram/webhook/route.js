import {
  MAX_MESSAGE_LENGTH,
  generateLlamamRewrite,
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
const MOLIM_TEAM_CHANNEL_URL = 'https://t.me/Molim_Team';

const OFFICIAL_DISPLAY_CHANNELS = [
  {
    label: 'القناة الرسمية',
    buttonText: '📢 قناة مُلم الرئيسية',
    url: MOLIM_TEAM_CHANNEL_URL,
  },
  {
    label: 'قروب المناقشة والاستفسارات',
    buttonText: '💬 قروب المناقشة والاستفسارات',
    url: MOLIM_TELEGRAM_CHANNEL_URL,
  },
];

// القروبات المسموح للبوت بالرد فيها (قروب النقاش المرتبط بقناة @Molim_Grants)
const OFFICIAL_GROUPS_REGISTRY = [
  {
    id: '-1001897145789',
    username: 'molim_scholarships', // المعرّف الداخلي القديم لقروب النقاش (لا يُعرض في الرسائل)
  },
  {
    id: '-1003591470197',
    username: 'molim_grants',
  },
];

const MULIMM_INLINE_KEYBOARD = {
  inline_keyboard: [
    [
      { text: '📢 قناة مُلم الرئيسية', url: MOLIM_TEAM_CHANNEL_URL },
      { text: '💬 قروب المناقشة', url: MOLIM_TELEGRAM_CHANNEL_URL },
    ],
    [{ text: '🌐 تصفح المنح', url: `${SITE_BASE_URL}/scholarships` }],
  ],
};

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlAttr(text) {
  return escapeHtml(text).replace(/"/g, '&quot;');
}

function getAllowedGroupsConfig() {
  const raw = process.env.TELEGRAM_ALLOWED_CHAT_IDS?.trim();
  const allowedIds = new Set();
  const allowedUsernames = new Set();

  if (!raw) {
    for (const g of OFFICIAL_GROUPS_REGISTRY) {
      if (g.id) allowedIds.add(g.id);
      if (g.username) allowedUsernames.add(g.username);
    }
    return { allowedIds, allowedUsernames, displayGroups: OFFICIAL_DISPLAY_CHANNELS };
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
      if (known?.id) allowedIds.add(known.id);
      continue;
    }

    if (/^-?\d+$/.test(token)) {
      allowedIds.add(token);
      const known = OFFICIAL_GROUPS_REGISTRY.find((g) => g.id === token);
      if (known?.username) allowedUsernames.add(known.username);
    }
  }

  return { allowedIds, allowedUsernames, displayGroups: OFFICIAL_DISPLAY_CHANNELS };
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

// ─── ميزة الإرسال باسم لمام (للمشرفين فقط: # إعادة صياغة / $ نص حرفي) ──────────
const ADMIN_CACHE_TTL_MS = 2 * 60 * 1000;
const adminStatusCache = new Map();

function parseAdminSayCommand(rawText) {
  if (!rawText) return null;

  // # متبوع بمسافة أو سطر جديد -> إعادة صياغة بأسلوب لمام (لا يلتقط الوسوم مثل #فريق_ملم)
  const rewriteMatch = rawText.match(/^#\s+([\s\S]+)$/);
  if (rewriteMatch) {
    const content = rewriteMatch[1].trim();
    return content ? { mode: 'rewrite', content } : null;
  }

  // $ غير متبوع برقم -> إرسال حرفي تماماً كما كتبه المشرف (لا يلتقط الأسعار مثل $50)
  const verbatimMatch = rawText.match(/^\$(?!\d)[ \t]*([\s\S]+)$/);
  if (verbatimMatch) {
    const content = verbatimMatch[1].trim();
    return content ? { mode: 'verbatim', content } : null;
  }

  return null;
}

async function isGroupAdmin(token, message) {
  const chatId = message?.chat?.id;
  if (!chatId) return false;

  // 1. المشرف المتخفي داخل القروب (Remain Anonymous)
  if (message.sender_chat?.id && String(message.sender_chat.id) === String(chatId)) {
    return true;
  }

  const userId = message.from?.id;
  if (!userId) return false;

  // 2. قائمة المشرفين الاختيارية في متغيرات البيئة
  const envAdmins = (process.env.TELEGRAM_ADMIN_IDS || '')
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (envAdmins.includes(String(userId))) {
    return true;
  }

  // 3. التحقق عبر Telegram API مع كاش لمدة دقيقتين
  const cacheKey = `${chatId}:${userId}`;
  const now = Date.now();
  const cached = adminStatusCache.get(cacheKey);
  if (cached && now - cached.ts < ADMIN_CACHE_TTL_MS) {
    return cached.isAdmin;
  }

  if (adminStatusCache.size > 500) {
    for (const [k, v] of adminStatusCache.entries()) {
      if (now - v.ts > ADMIN_CACHE_TTL_MS) adminStatusCache.delete(k);
    }
  }

  try {
    const res = await telegramApi(token, 'getChatMember', {
      chat_id: chatId,
      user_id: userId,
    });
    const status = res?.result?.status;
    const isAdmin = Boolean(res?.ok && (status === 'creator' || status === 'administrator'));
    adminStatusCache.set(cacheKey, { isAdmin, ts: now });
    return isAdmin;
  } catch (err) {
    console.error('getChatMember failed:', err);
    return false;
  }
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

function isReplyToOtherUser(message, botInfo) {
  const replyMsg = message?.reply_to_message;
  if (!replyMsg) return false;
  if (isReplyToBot(message, botInfo)) return false;
  const repliedText = (replyMsg.text || replyMsg.caption || '').trim();
  return repliedText.length > 0;
}

const QUESTION_OR_REQUEST_PATTERN =
  /(?:كيف|ايش|وش|شنو|شو|ازاي|شلون|ما\s+هو|ما\s+هي|ماهو|ماهي|هل|متى|وين|اين|ليش|لماذا|كم|ابغى|ابي|ابغا|عايز|بدي|اريد|احتاج|ممكن|تقدر|ساعدني|ساعدنا|اشرح|وضح|عرفني|لخص|فصل|رابط|شروط|تقديم|تسجيل|منحه|منح|تخصص|سيره|خطاب|توصيه|ايلتس|توفل|اختبار|دليل|مكتبه|تطوع|ielts|toefl|sat|csca|cv)/i;

function hasDirectLamamName(rawText) {
  const withoutDiacritics = rawText.replace(/[\u064B-\u0652\u0670]/g, '');
  const normalized = normalizeArabic(rawText);

  const hasExactShaddaLamma = /(?:^|[\s،.؟?!:])لمّا(?=$|[\s،.؟?!:])/.test(rawText);
  return (
    hasExactShaddaLamma ||
    /(?:^|[\s،.؟?!:])(?:لمام|اللمام|يا\s*لمام|يالمام|ذكاء\s+ملم|يا\s*لما)(?=$|[\s،.؟?!:])/.test(
      normalized
    ) ||
    /(?:^|[\s،.؟?!:])(?:لمام|ذكاء\s+مُلم|ذكاء\s+ملم)(?=$|[\s،.؟?!:])/.test(withoutDiacritics)
  );
}

function hasStandaloneOrVocativeMolim(rawText) {
  const normalized = normalizeArabic(rawText);
  return (
    normalized === 'ملم' ||
    /(?:^|[\s،.؟?!:])(?:يا\s*ملم|ياملم)(?=$|[\s،.؟?!:])/.test(normalized)
  );
}

function hasAnyWakeCall(rawText, botUsername) {
  return (
    isBotMentioned({ entities: [] }, rawText, botUsername) ||
    hasDirectLamamName(rawText) ||
    hasStandaloneOrVocativeMolim(rawText)
  );
}

/**
 * Checks if a message mentions platform wake names (لمام / ملم / ذكاء ملم / لمّا).
 * - Direct call to Lamam (لمام / يا لمام) always responds (including friendly jokes & compliments).
 * - Mentions of "ملم" alone only trigger if vocative ("يا ملم") or accompanied by a question/request.
 */
function matchesWakeWord(rawText) {
  if (hasDirectLamamName(rawText)) return true;

  const withoutDiacritics = rawText.replace(/[\u064B-\u0652\u0670]/g, '');
  const normalized = normalizeArabic(rawText);
  const hasMolimWord =
    /(?:^|[\s،.؟?!:])(?:ملم|بملم|لملم|يا\s*ملم|ياملم)(?=$|[\s،.؟?!:])/.test(normalized) ||
    /(?:^|[\s،.؟?!:])(?:مُلم|ملم)(?=$|[\s،.؟?!:])/.test(withoutDiacritics);

  if (!hasMolimWord) return false;

  if (/[؟?]/.test(rawText) || QUESTION_OR_REQUEST_PATTERN.test(normalized)) {
    return true;
  }

  const praiseOnlyPattern =
    /^(?:شكرا|شكراً|يعطيك\s+العافيه|ما\s+قصرت|جزاك\s+الله\s+خير|تسلم|الله\s+يسعدك|رهيب|ممتاز|كفو|مشكور)\b/;
  const strippedWake = normalized.replace(/(?:يا\s*)?(?:ملم|بملم|لملم)/g, '').trim();
  if (!strippedWake || praiseOnlyPattern.test(strippedWake)) {
    return false;
  }

  return /(?:^|[\s،])يا\s*ملم\b/.test(normalized);
}

function extractReplyInstruction(rawText, botUsername) {
  let cleaned = String(rawText || '');
  if (botUsername) {
    cleaned = cleaned.replace(new RegExp(`@${botUsername}`, 'gi'), ' ');
  }
  cleaned = cleaned
    .replace(/[\u064B-\u0652\u0670]/g, '')
    .replace(/(?:يا\s*)?(?:اللمام|يالمام|لمام|لمّا|ذكاء\s+ملم|مُلم|ملم)/gi, ' ')
    .replace(/^(?:[\s،.؟?!:]+)|(?:[\s،.؟?!:]+)$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const pureSummonOnly =
    /^(?:جاوبه|جاوب|جاوب عليه|جاوبها|رد عليه|رد عليها|رد|ساعده|ساعدها|افيده|أفيده|فيده|فيدنا|تفضل|هلا|بالله|لو سمحت|ممكن|تكفى)$/i;

  if (!cleaned || pureSummonOnly.test(cleaned)) {
    return '';
  }
  return cleaned;
}

function isOnlyWakeCall(rawText, botUsername) {
  return extractReplyInstruction(rawText, botUsername) === '';
}

function isPureSocialBanter(rawText) {
  if (!rawText || /[؟?]/.test(rawText)) return false;
  const normalized = normalizeArabic(rawText);
  return !QUESTION_OR_REQUEST_PATTERN.test(normalized);
}

function shouldRespondInGroup(message, text, botInfo) {
  if (!text.trim()) return false;
  if (message.chat?.type === 'private') return false;

  if (isReplyToBot(message, botInfo)) return true;
  if (isBotMentioned(message, text, botInfo.username)) return true;

  // إذا ردّ عضو على رسالة عضو آخر وذكر لمام أو ملم: يرد لمام على سؤال العضو الأصلي
  if (isReplyToOtherUser(message, botInfo) && hasAnyWakeCall(text, botInfo.username)) {
    return true;
  }

  return matchesWakeWord(text);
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
      [{ text: '🌐 موقع مُلم', url: SITE_BASE_URL }],
    ],
  };
}

function buildPrivateChatReply(displayGroups) {
  return (
    'أهلاً بك! أنا <b>لمام</b>، المساعد الذكي لمنصة مُلم 🎓\n\n' +
    'عذراً، أنا <b>لا أرد على الاستفسارات في المحادثات الخاصة</b>، وأعمل فقط داخل قروب المناقشة الرسمي لمنصة مُلم على تيليجرام.\n\n' +
    'انضم إلينا لطرح سؤالك ومتابعة المنح:\n' +
    `${buildAllowedGroupsLines(displayGroups)}\n\n` +
    'لطرح سؤالك داخل القروب:\n' +
    '• اذكر كلمة <b>لمام</b> أو <b>ملم</b> مع سؤالك\n' +
    '• أو اعمل رد (Reply) على سؤال أي عضو واكتب <b>لمام</b> لأجيب عليه\n' +
    '• أو اعمل لي منشن <code>@</code> أو رد (Reply) على رسالتي\n\n' +
    `كما يمكنك استخدام لمام مباشرة عبر الموقع:\n${SITE_BASE_URL}`
  );
}

function buildUnauthorizedGroupReply(displayGroups) {
  return (
    'أهلاً بكم! أنا <b>لمام</b>، المساعد الذكي لمنصة مُلم 🎓\n\n' +
    'عذراً، أنا <b>لا أرد على الاستفسارات في هذا القروب</b>، وأعمل حصرياً داخل قروب المناقشة الرسمي لمنصة مُلم فقط.\n\n' +
    'للاستفادة من لمام وطرح أسئلتك حول المنح الدراسية، انضم إلينا هنا:\n' +
    `${buildAllowedGroupsLines(displayGroups)}\n\n` +
    `كما يمكنك التحدث معي مباشرة عبر الموقع:\n${SITE_BASE_URL}`
  );
}

const GROUP_HELP_REPLY =
  'أهلاً بكم! أنا <b>لمام</b>، المساعد الذكي لمنصة مُلم 🎓\n\n' +
  'أجيب عن استفساراتكم حول المنح الدراسية، شروط التقديم، السيرة الذاتية، خطاب النية، واختبارات اللغة (IELTS / TOEFL / SAT / CSCA).\n\n' +
  'لطرح سؤال في القروب:\n' +
  '• اذكر <b>لمام</b> أو <b>ذكاء ملم</b> ضمن سؤالك\n' +
  '• أو اعمل رد (Reply) على سؤال أي عضو واكتب <b>لمام</b> وسأجيب عليه مباشرة\n' +
  '• أو اعمل لي منشن <code>@</code> أو رد (Reply) على رسالتي';

function formatMarkdownToTelegramHtml(rawText) {
  let text = String(rawText || '').replace(/\r\n/g, '\n');

  // 1. تحويل الروابط النسبية [نص](/مسار) إلى روابط كاملة
  text = text.replace(/\[([^\]]+)\]\((\/[^)]*)\)/g, (_, label, path) => {
    return `[${label}](${SITE_BASE_URL}${path})`;
  });

  // 2. حفظ الروابط الكاملة في عناصر نائبة للحفاظ على _ داخل الروابط
  const linkPlaceholders = [];
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => {
    const token = `\u0000LNK${linkPlaceholders.length}\u0000`;
    linkPlaceholders.push(`<a href="${escapeHtmlAttr(url)}">${escapeHtml(label)}</a>`);
    return token;
  });

  // 3. حفظ مقاطع الكود المضمنة
  const codePlaceholders = [];
  text = text.replace(/`([^`\n]+)`/g, (_, code) => {
    const token = `\u0000CODE${codePlaceholders.length}\u0000`;
    codePlaceholders.push(`<code>${escapeHtml(code)}</code>`);
    return token;
  });

  // 4. ترميز رموز HTML الخاصة فقط (دون المساس بشرطة السطر السفلي _)
  text = escapeHtml(text);

  // 5. تحويل العناوين العرضية أو الفواصل إن وُجدت إلى نص عريض نظيف
  text = text.replace(/^#{1,6}\s+(.+)$/gm, '<b>$1</b>');
  text = text.replace(/^\s*-{3,}\s*$/gm, '');

  // 6. تحويل **نص** إلى <b>نص</b> مع تنظيف أي نجمتين غير مغلقة
  text = text.replace(/\*\*([^\n*]+?)\*\*/g, '<b>$1</b>');
  text = text.replace(/\*\*/g, '');

  // 7. استعادة الكود والروابط
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codePlaceholders[Number(i)] || '');
  text = text.replace(/\u0000LNK(\d+)\u0000/g, (_, i) => linkPlaceholders[Number(i)] || '');

  return text.replace(/\n{3,}/g, '\n\n').trim();
}

function stripHtmlToPlainText(htmlText) {
  return String(htmlText || '')
    .replace(/<a\s+href="([^"]+)"[^>]*>([^<]+)<\/a>/gi, '$2 ($1)')
    .replace(/<\/?(?:b|strong|i|em|code|pre|u|s)>/gi, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
}

function splitTelegramMessage(text, maxLen = 3400) {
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

function prepareTelegramChunks(text, parseMode = 'HTML', isPreformattedHtml = false) {
  if (isPreformattedHtml || parseMode !== 'HTML') {
    return splitTelegramMessage(text, 4000);
  }

  const rawChunks = splitTelegramMessage(text, 3200);
  const htmlChunks = [];

  const pushFormatted = (rawChunk) => {
    const html = formatMarkdownToTelegramHtml(rawChunk);
    if (html.length <= 4000 || rawChunk.length <= 400) {
      htmlChunks.push(html);
      return;
    }
    const smallerParts = splitTelegramMessage(rawChunk, Math.max(400, Math.floor(rawChunk.length / 2)));
    if (smallerParts.length <= 1) {
      htmlChunks.push(html.slice(0, 4000));
      return;
    }
    for (const part of smallerParts) {
      pushFormatted(part);
    }
  };

  for (const rc of rawChunks) {
    pushFormatted(rc);
  }

  return htmlChunks;
}

async function sendTelegramReply(
  token,
  chatId,
  text,
  replyToMessageId,
  messageThreadId = null,
  includeButtons = true,
  customKeyboard = null,
  parseMode = 'HTML',
  isPreformattedHtml = false
) {
  const chunks = prepareTelegramChunks(text, parseMode, isPreformattedHtml);
  for (let i = 0; i < chunks.length; i++) {
    const isLast = i === chunks.length - 1;
    const formattedChunk = chunks[i];

    const basePayload = {
      chat_id: chatId,
      text: formattedChunk,
      disable_web_page_preview: true,
      ...(messageThreadId ? { message_thread_id: messageThreadId } : {}),
      ...(i === 0 && replyToMessageId
        ? { reply_to_message_id: replyToMessageId, allow_sending_without_reply: true }
        : {}),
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
    // إذا فشل تنسيق HTML لأي سبب، أعد الإرسال كنص عادي نظيف دون وسوم
    if (!res.ok) {
      console.error('Telegram sendMessage parse failed:', res.description || res);
      await telegramApi(token, 'sendMessage', {
        ...basePayload,
        text: stripHtmlToPlainText(formattedChunk),
      });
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

    const isAnonymousGroupAdmin = Boolean(
      message?.sender_chat?.id &&
        message?.chat?.id &&
        String(message.sender_chat.id) === String(message.chat.id)
    );
    if (!message || (message.from?.is_bot && !isAnonymousGroupAdmin)) {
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

    // المحادثات الخاصة: رد تلقائي ثابت مع روابط القنوات الرسمية بدون تشغيل الذكاء الاصطناعي
    if (message.chat?.type === 'private') {
      await sendTelegramReply(
        token,
        chatId,
        buildPrivateChatReply(groupsConfig.displayGroups),
        null,
        null,
        true,
        buildOfficialGroupsKeyboard(groupsConfig.displayGroups),
        'HTML',
        true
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
          'HTML',
          true
        );
      }
      return Response.json({ ok: true });
    }

    // أوامر المشرفين للإرسال باسم لمام (# إعادة صياغة / $ نص حرفي)
    const sayCmd = parseAdminSayCommand(rawText);
    if (sayCmd) {
      const adminAllowed = await isGroupAdmin(token, message);
      if (adminAllowed) {
        try {
          await telegramApi(token, 'deleteMessage', {
            chat_id: chatId,
            message_id: message.message_id,
          });
        } catch (delErr) {
          console.error('Failed to delete admin trigger message:', delErr);
        }

        const replyTargetId = message.reply_to_message?.message_id || null;

        if (sayCmd.mode === 'verbatim') {
          await sendTelegramReply(
            token,
            chatId,
            sayCmd.content,
            replyTargetId,
            threadId,
            false,
            null,
            null,
            true
          );
          return Response.json({ ok: true });
        }

        await telegramApi(token, 'sendChatAction', {
          chat_id: chatId,
          action: 'typing',
          ...(threadId ? { message_thread_id: threadId } : {}),
        });

        const repliedMsg = message.reply_to_message;
        const repliedText = (repliedMsg?.text || repliedMsg?.caption || '').trim();
        const repliedContext = repliedText
          ? {
              author: repliedMsg?.from?.first_name || 'أحد الأعضاء',
              text: repliedText,
            }
          : null;

        const rewritten = await generateLlamamRewrite({
          instruction: sayCmd.content,
          repliedContext,
        });

        await sendTelegramReply(
          token,
          chatId,
          rewritten || sayCmd.content,
          replyTargetId,
          threadId,
          false,
          null,
          'HTML',
          false
        );
        return Response.json({ ok: true });
      }
    }

    // أوامر /start و /help في القروبات (عند توجيهها للبوت فقط)
    if (/^\/(start|help)(?:@\S+)?$/i.test(rawText)) {
      if (isBotMentioned(message, rawText, botInfo.username)) {
        await sendTelegramReply(
          token,
          chatId,
          GROUP_HELP_REPLY,
          message.message_id,
          threadId,
          true,
          null,
          'HTML',
          true
        );
      }
      return Response.json({ ok: true });
    }

    if (!shouldRespondInGroup(message, rawText, botInfo)) {
      return Response.json({ ok: true });
    }

    const replyToOther = isReplyToOtherUser(message, botInfo);
    const cleanedText = botInfo.username
      ? rawText.replace(new RegExp(`@${botInfo.username}`, 'gi'), '').trim()
      : rawText;

    let history = [];
    let ragQuery = cleanedText;
    let replyTargetId = message.message_id;
    let includeButtons = true;

    if (replyToOther) {
      const repliedMsg = message.reply_to_message;
      const repliedText = (repliedMsg.text || repliedMsg.caption || '').trim();
      const askerName = repliedMsg.from?.first_name || 'أحد الأعضاء';
      const extraInstruction = extractReplyInstruction(cleanedText, botInfo.username);

      if (repliedText.length + extraInstruction.length > MAX_MESSAGE_LENGTH) {
        await sendTelegramReply(
          token,
          chatId,
          'السؤال طويل جداً، يرجى اختصاره (الحد الأقصى 2000 حرف).',
          message.message_id,
          threadId,
          false,
          null,
          'HTML',
          true
        );
        return Response.json({ ok: true });
      }

      ragQuery = extraInstruction ? `${repliedText} ${extraInstruction}` : repliedText;
      const userMessage = extraInstruction
        ? `سؤال من العضو (${askerName}) في القروب:\n${repliedText}\n\nطلب إضافي من العضو الذي استدعاك:\n${extraInstruction}`
        : `سؤال من العضو (${askerName}) في القروب (تم استدعاؤك للإجابة على سؤاله مباشرة وباختصار مرتب):\n${repliedText}`;

      history = [{ role: 'user', content: userMessage }];
      replyTargetId = repliedMsg.message_id || message.message_id;
      includeButtons = true;
    } else {
      const replyingToBot = isReplyToBot(message, botInfo);
      if (!replyingToBot && (!cleanedText || isOnlyWakeCall(cleanedText, botInfo.username))) {
        await sendTelegramReply(
          token,
          chatId,
          'سمّ! تفضل بسؤالك وأنا حاضر أساعدك 😊',
          message.message_id,
          threadId,
          false,
          null,
          'HTML',
          true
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
          false,
          null,
          'HTML',
          true
        );
        return Response.json({ ok: true });
      }

      if (replyingToBot && message.reply_to_message?.text) {
        history.push({ role: 'assistant', content: message.reply_to_message.text });
      }
      history.push({ role: 'user', content: cleanedText });
      ragQuery = cleanedText;
      replyTargetId = message.message_id;
      includeButtons = !isPureSocialBanter(cleanedText);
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
          true,
          null,
          'HTML',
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

    const aiReply = await generateLlamamText({
      history,
      forTelegram: true,
      searchQuery: ragQuery,
      telegramUsername: message.from?.username || '',
    });
    const finalReply =
      aiReply || 'عذراً، لم أتمكن من توليد إجابة مناسبة الآن. حاول إعادة صياغة سؤالك.';

    await sendTelegramReply(
      token,
      chatId,
      finalReply,
      replyTargetId,
      threadId,
      includeButtons,
      null,
      'HTML',
      false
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
