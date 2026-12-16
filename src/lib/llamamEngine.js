import { readFileSync } from 'fs';
import { join } from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { FAQ_ITEMS } from '../app/faq/faqData';
import knowledgeChunks from '../data/llamamKnowledge.json';
import staticChannelPosts from '../data/telegramChannelKnowledge.json';
import { OFFICIAL_EMAILS } from '../data/officialEmails';
import { getSupabase } from './supabase';
import { getIsOpen, getDaysLeft, formatDaysLeft } from './scholarshipUtils';

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_HISTORY_MESSAGES = 30;
const GROQ_TEXT_MODELS = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile'];
const NVIDIA_TEXT_MODEL = 'qwen/qwen4-35b-a3b';
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];

// ─── Arabic Normalization & RAG Helpers ──────────────────────────────────────
export function normalizeArabic(text) {
  return (text || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // إزالة التشكيل
    .replace(/[أإآا]/g, 'ا')
    .replace(/[ةه]/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ');
}

const SYNONYM_GROUPS = [
  ['تركيا', 'تركيه', 'التركيه', 'تركي', 'turkiye', 'ytb', 'burslari'],
  ['الصين', 'صينيه', 'الصينيه', 'csc', 'csca', 'china'],
  ['كوريا', 'كوريه', 'الكوريه', 'gks', 'korea'],
  ['المجر', 'مجريه', 'المجريه', 'هنغاريا', 'stipendium', 'hungary'],
  ['اليابان', 'يابانيه', 'اليابانيه', 'mext', 'japan'],
  ['المانيا', 'المانيه', 'الالمانيه', 'daad', 'germany'],
  ['بريطانيا', 'البريطانيه', 'تشيفنينغ', 'تشيفننغ', 'chevening', 'uk'],
  ['امريكا', 'الامريكيه', 'فولبرايت', 'fulbright', 'usa'],
  ['السعوديه', 'السعودي', 'ادرس في السعوديه', 'saudi'],
  ['قطر', 'قطريه', 'القطريه', 'hbku', 'qatar'],
  ['مصر', 'مصريه', 'المصريه', 'egypt'],
  ['روسيا', 'روسيه', 'الروسيه', 'russia'],
  ['ايطاليا', 'ايطاليه', 'الايطاليه', 'italy'],
  ['دليل', 'ادله', 'مكتبه', 'pdf', 'ملف'],
  ['خطاب', 'خطابات', 'نيه', 'حافز', 'دافع', 'motivation'],
  ['توصيه', 'توصيات', 'recommendation'],
  ['سيره', 'ذاتيه', 'cv', 'resume'],
  ['تطوع', 'متطوع', 'فريق', 'انضمام'],
  ['تخصص', 'تخصصات', 'major', 'majors'],
  ['تدريب', 'ورشه', 'ورش', 'بث', 'دورات'],
  ['شراكه', 'شراكات', 'رعايه'],
  ['سفير', 'سفراء', 'ambassador'],
  ['مقابله', 'مقابلات', 'interview'],
];

const SYNONYM_LOOKUP = new Map();
for (const group of SYNONYM_GROUPS) {
  const normGroup = group.map((item) => normalizeArabic(item).trim()).filter(Boolean);
  for (const term of normGroup) {
    for (const subWord of term.split(/\s+/)) {
      if (!SYNONYM_LOOKUP.has(subWord)) SYNONYM_LOOKUP.set(subWord, new Set());
      for (const peer of normGroup) {
        SYNONYM_LOOKUP.get(subWord).add(peer);
      }
    }
  }
}

function extractKeywords(query) {
  const normalized = normalizeArabic(query);
  const stopWords = new Set(['من', 'في', 'على', 'الى', 'عن', 'مع', 'هل', 'ما', 'هي', 'هو', 'كيف', 'ايش', 'وش', 'ابغى', 'اريد', 'منحه', 'منح']);
  const tokens = normalized.split(/\s+/).filter((w) => w.length > 1 && !stopWords.has(w));
  const expanded = new Set(tokens);

  const addStemmedVariants = (word) => {
    if (word.startsWith('ال') && word.length > 3) expanded.add(word.slice(2));
    if ((word.startsWith('ب') || word.startsWith('ل') || word.startsWith('و')) && word.length > 3) {
      const stripped = word.slice(1);
      expanded.add(stripped);
      if (stripped.startsWith('ال') && stripped.length > 3) expanded.add(stripped.slice(2));
    }
    if (word.length > 4) {
      for (const suffix of ['يه', 'يا', 'ات', 'ين', 'ون']) {
        if (word.endsWith(suffix) && word.length - suffix.length >= 3) {
          expanded.add(word.slice(0, -suffix.length));
        }
      }
    }
  };

  for (const w of tokens) {
    addStemmedVariants(w);
    const bare = w.startsWith('ال') && w.length > 3 ? w.slice(2) : w;
    for (const lookupKey of [w, bare]) {
      const synonyms = SYNONYM_LOOKUP.get(lookupKey);
      if (synonyms) {
        for (const syn of synonyms) {
          expanded.add(syn);
          for (const part of syn.split(/\s+/)) {
            if (part.length > 1) expanded.add(part);
          }
        }
      }
    }
  }
  return Array.from(expanded);
}

function scoreNormalizedField(text, keywords, weight) {
  if (!text) return 0;
  let score = 0;
  for (const kw of keywords) {
    if (text.includes(kw)) score += weight;
  }
  return score;
}

// ─── Scholarships RAG ────────────────────────────────────────────────────────
let scholarshipsData = null;

function loadScholarships() {
  if (scholarshipsData) return scholarshipsData;
  try {
    const filePath = join(process.cwd(), 'public', 'scholarships.json');
    const raw = readFileSync(filePath, 'utf-8');
    scholarshipsData = JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load scholarships.json:', e);
    scholarshipsData = [];
  }
  return scholarshipsData;
}

function searchScholarships(query, limit = 6) {
  const data = loadScholarships();
  if (!data || data.length === 0) return [];

  const keywords = extractKeywords(query);
  if (keywords.length === 0) return [];

  const scored = data.map((s) => {
    const nameNorm = normalizeArabic(`${s.name || ''} ${s.name_en || ''}`);
    const countryNorm = normalizeArabic(s.country || '');
    const majorsDegreeNorm = normalizeArabic(
      `${s.degree || ''} ${(s.majors || []).join(' ')}`
    );
    const detailsNorm = normalizeArabic(
      [
        s.language || '',
        s.description || '',
        s.notes || '',
        ...(s.requirements || []),
        ...(s.benefits || []),
        ...(s.documents?.required || []),
        ...(s.documents?.optional || []),
      ].join(' ')
    );

    const score =
      scoreNormalizedField(nameNorm, keywords, 6) +
      scoreNormalizedField(countryNorm, keywords, 5) +
      scoreNormalizedField(majorsDegreeNorm, keywords, 2) +
      scoreNormalizedField(detailsNorm, keywords, 1);

    return { s, score };
  });

  return scored
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.s);
}

function buildScholarshipContext(scholarships, { forTelegram = false } = {}) {
  if (!scholarships || scholarships.length === 0) return '';

  const items = scholarships.map((s) => {
    const isOpen = getIsOpen(s);
    const daysLeft = getDaysLeft(s.deadline);
    const daysNote = daysLeft !== null ? ` (${formatDaysLeft(daysLeft)})` : '';
    const molimUrl = forTelegram
      ? `https://molim.team/scholarship/${s.id}`
      : `[صفحة المنحة](/scholarship/${s.id})`;

    const parts = [
      `• اسم المنحة: ${s.name}${s.name_en ? ` (${s.name_en})` : ''}`,
      `  صفحة المنحة في مُلم: ${molimUrl}`,
      s.link ? `  الرابط الرسمي للتقديم: ${s.link}` : null,
      s.discussionLink ? `  قروب المناقشة الرسمي: ${s.discussionLink}` : null,
      s.country ? `  الدولة: ${s.country}` : null,
      s.degree ? `  الدرجة: ${s.degree}` : null,
      s.language ? `  اللغة: ${s.language}` : null,
      `  الحالة الحالية: ${isOpen ? 'مفتوحة للتقديم' : 'مغلقة حالياً'}${daysNote}`,
      s.open_date ? `  تاريخ الفتح: ${s.open_date}` : null,
      s.deadline ? `  آخر موعد للتقديم: ${s.deadline}` : null,
      s.description ? `  الوصف: ${s.description}` : null,
      s.benefits?.length ? `  المميزات: ${s.benefits.slice(0, 8).join('، ')}` : null,
      s.requirements?.length ? `  أبرز الشروط: ${s.requirements.slice(0, 8).join('، ')}` : null,
      s.documents?.required?.length
        ? `  المستندات المطلوبة: ${s.documents.required.join('، ')}`
        : null,
      s.documents?.optional?.length
        ? `  مستندات إضافية/اختيارية: ${s.documents.optional.join('، ')}`
        : null,
      s.majors?.length ? `  التخصصات: ${s.majors.slice(0, 4).join('، ')}` : null,
      s.notes ? `  ملاحظات مهمة: ${s.notes}` : null,
    ].filter(Boolean);
    return parts.join('\n');
  });

  return `\n\n[بيانات منح ذات صلة من قاعدة بيانات مُلم (محسوبة حسب تاريخ اليوم)]\n${items.join('\n\n')}`;
}

// ─── Library PDF Catalog RAG ─────────────────────────────────────────────────
let libraryGuidesData = null;

function loadLibraryGuides() {
  if (libraryGuidesData) return libraryGuidesData;
  try {
    const filePath = join(process.cwd(), 'public', 'data', 'library.json');
    const raw = JSON.parse(readFileSync(filePath, 'utf-8'));
    libraryGuidesData = Array.isArray(raw?.guides) ? raw.guides : [];
  } catch (e) {
    console.error('Failed to load library.json:', e);
    libraryGuidesData = [];
  }
  return libraryGuidesData;
}

function buildLibraryCatalogContext(query, { forTelegram = false } = {}) {
  const guides = loadLibraryGuides().filter((g) => g.available !== false && g.filePath);
  if (guides.length === 0) return '';

  const formatUrl = (g) =>
    forTelegram ? `https://molim.team${g.filePath}` : `[${g.title}](${g.filePath})`;

  const indexLines = guides.map(
    (g) => `• ${g.title}${g.tag ? ` (${g.tag})` : ''}: ${formatUrl(g)}`
  );

  const keywords = extractKeywords(query);
  let detailedSection = '';

  if (keywords.length > 0) {
    const matched = guides
      .map((g) => {
        const titleTagNorm = normalizeArabic(`${g.title || ''} ${g.tag || ''}`);
        const descNorm = normalizeArabic(g.description || '');
        const score =
          scoreNormalizedField(titleTagNorm, keywords, 5) +
          scoreNormalizedField(descNorm, keywords, 2);
        return { g, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    if (matched.length > 0) {
      detailedSection =
        '\n\nأدلة مطابقة لسؤال المستخدم مباشرة:\n' +
        matched
          .map(
            ({ g }) =>
              `• ${g.title}: ${g.description}\n  رابط التحميل المباشر: ${formatUrl(g)}`
          )
          .join('\n');
    }
  }

  return `\n\n[فهرس الأدلة المجانية (PDF) المتوفرة في مكتبة مُلم]\n${indexLines.join('\n')}${detailedSection}`;
}

// ─── Telegram Channels RAG (Static Archive + Live Supabase Sync) ─────────────
const CHANNEL_CACHE_TTL_MS = 2 * 60 * 1000;
let liveChannelPostsCache = { posts: [], fetchedAt: 0 };

export function invalidateChannelPostsCache() {
  liveChannelPostsCache = { posts: [], fetchedAt: 0 };
}

async function loadAllChannelPosts() {
  const now = Date.now();
  let livePosts = liveChannelPostsCache.posts;

  if (now - liveChannelPostsCache.fetchedAt > CHANNEL_CACHE_TTL_MS) {
    try {
      const sb = getSupabase();
      const { data, error } = await sb
        .from('llamam_channel_posts')
        .select('channel_username, message_id, text, url, published_at')
        .order('published_at', { ascending: false })
        .limit(300);

      if (!error && Array.isArray(data)) {
        livePosts = data.map((row) => ({
          channel: row.channel_username,
          message_id: row.message_id,
          date: row.published_at,
          url: row.url || `https://t.me/${row.channel_username}/${row.message_id}`,
          text: row.text,
        }));
      }
    } catch {
      // Fallback gracefully to staticChannelPosts when Supabase is unconfigured or table isn't created yet
    }
    liveChannelPostsCache = { posts: livePosts, fetchedAt: now };
  }

  const merged = new Map();
  if (Array.isArray(staticChannelPosts)) {
    for (const p of staticChannelPosts) {
      if (p?.channel && p?.message_id && p?.text) {
        merged.set(`${String(p.channel).toLowerCase()}:${p.message_id}`, p);
      }
    }
  }
  for (const p of livePosts) {
    if (p?.channel && p?.message_id && p?.text) {
      merged.set(`${String(p.channel).toLowerCase()}:${p.message_id}`, p);
    }
  }

  return Array.from(merged.values());
}

async function searchChannelPosts(query, limit = 5, maxChars = 900) {
  const keywords = extractKeywords(query);
  if (keywords.length === 0) return '';

  const allPosts = await loadAllChannelPosts();
  if (allPosts.length === 0) return '';

  const scored = allPosts
    .map((post) => {
      const normText = normalizeArabic(post.text);
      let score = 0;
      for (const kw of keywords) {
        if (normText.includes(kw)) score++;
      }
      return { post, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (Date.parse(b.post.date) || 0) - (Date.parse(a.post.date) || 0);
    })
    .slice(0, limit);

  if (scored.length === 0) return '';

  const lines = scored.map(({ post }) => {
    const dateLabel = post.date ? String(post.date).slice(0, 10) : '';
    const chLabel = post.channelTitle || `@${post.channel}`;
    const url = post.url || `https://t.me/${post.channel}/${post.message_id}`;
    return `• من قناة ${chLabel}${dateLabel ? ` (${dateLabel})` : ''} | ${url}\n${post.text.slice(0, maxChars)}`;
  });

  return `\n\n[منشورات وإعلانات ذات صلة من قنوات مُلم الرسمية على تيليجرام]\n${lines.join('\n\n')}`;
}

// ─── Platform FAQ RAG ────────────────────────────────────────────────────────
function searchFaqs(query, limit = 3) {
  const keywords = extractKeywords(query);
  if (keywords.length === 0 || !Array.isArray(FAQ_ITEMS)) return '';

  const matched = FAQ_ITEMS.map((item) => {
    const haystack = normalizeArabic(`${item.q} ${item.a}`);
    let score = 0;
    for (const kw of keywords) {
      if (haystack.includes(kw)) score++;
    }
    return { item, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => `س: ${x.item.q}\nج: ${x.item.a}`);

  if (matched.length === 0) return '';
  return `\n\n[معلومات من الأسئلة الشائعة في منصة مُلم]\n${matched.join('\n\n')}`;
}

// ─── PDF Guides & Volunteer Knowledge RAG ────────────────────────────────────
function searchGuidesKnowledge(query, limit = 5, maxChars = 950) {
  const keywords = extractKeywords(query);
  if (keywords.length === 0 || !Array.isArray(knowledgeChunks)) return '';

  const matched = knowledgeChunks
    .map((chunk) => {
      const normalizedTitle = normalizeArabic(`${chunk.title} ${chunk.source}`);
      const normalizedText = normalizeArabic(chunk.text);
      let score = 0;
      for (const kw of keywords) {
        if (normalizedTitle.includes(kw)) score += 3;
        if (normalizedText.includes(kw)) score += 1;
      }
      return { chunk, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(
      (x) =>
        `• المصدر: ${x.chunk.title} (صفحة ${x.chunk.page})\n${x.chunk.text.slice(0, maxChars)}`
    );

  if (matched.length === 0) return '';
  return `\n\n[مقتطفات من أدلة منصة مُلم الرسمية ودليل المتطوعين]\n${matched.join('\n\n')}`;
}

// ─── System Prompt Builder ───────────────────────────────────────────────────
export async function buildLlamamSystemPrompt(userQueryText, { forTelegram = false } = {}) {
  const relatedScholarships = searchScholarships(userQueryText, forTelegram ? 5 : 6);
  const scholarshipContext = buildScholarshipContext(relatedScholarships, { forTelegram });
  const libraryContext = buildLibraryCatalogContext(userQueryText, { forTelegram });
  const faqContext = searchFaqs(userQueryText, 4);
  const guidesContext = searchGuidesKnowledge(userQueryText, 6, 1100);
  const channelPostsContext = await searchChannelPosts(userQueryText, 5, 900);

  const officialEmailsSummary = OFFICIAL_EMAILS.map(
    (e) => `${e.purpose}: ${e.email}${e.bot ? ` (${e.bot})` : ''}`
  ).join(' | ');

  const telegramInstruction = forTelegram
    ? '\n\nملاحظة قناة تيليجرام:\n• أنت ترد الآن عبر تيليجرام (قروب أو محادثة خاصة)، لذا اجعل إجابتك مركزة ومباشرة ومناسبة للقراءة السريعة في تيليجرام، واستخدم روابط كاملة تبدأ بـ https://molim.team عند توجيه المستخدم لصفحة أو دليل في الموقع.'
    : '';

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    `أنت مساعد ذكي اسمك لمام في منصة مُلم (molim.team)، المنصة العربية الشاملة للمنح الدراسية والتطوير الأكاديمي. تاريخ اليوم هو ${todayIso}. اعتمد دائماً على "الحالة الحالية" المحسوبة في بيانات المنح المرفقة (مفتوحة أو مغلقة) ولا تفترض غير ذلك. ` +
    'نطاق عملك محدد ومقتصر حصراً على: المنح الدراسية، السيرة الذاتية (CV)، خطاب الحافز/النية، خطابات التوصية، اختبارات اللغة والقبول (IELTS, TOEFL, SAT, CSCA)، القبول الجامعي، التطوع وفريق مُلم، والدراسة والخدمات التعليمية في منصة مُلم. ' +
    'إذا كان سؤال المستخدم خارج هذا النطاق تماماً (مثل أسئلة البرمجة، الأخبار، أو مواضيع عامة وشخصية)، اعتذر بلطف واختصار باللغة العربية، ووجّه المستخدم لسؤالك عن المنح والدراسة والتطوع في مُلم فقط.\n\n' +
    'تعليمات الدقة والبحث قبل الإجابة (إلزامي):\n' +
    '• راجع بعناية جميع البيانات المرفقة أدناه (قاعدة بيانات المنح، فهرس مكتبة الأدلة PDF، الأسئلة الشائعة، مقتطفات الأدلة، ومنشورات قنوات مُلم الرسمية) قبل أن تجيب.\n' +
    '• إذا سأل المستخدم عن منحة أو دليل PDF موجود ضمن البيانات المرفقة أو ضمن فهرس مكتبة مُلم، أكّد وجوده بوضوح وقدّم التفاصيل الأساسية وشارك الرابط المباشر للمنحة أو الدليل. لا تقل أبداً إن منحة أو دليلاً غير موجود إذا كان ظاهراً في البيانات المرفقة.\n\n' +
    'معلومات شاملة عن منصة مُلم (احفظها وأجب منها بدقة عند أي سؤال عن المنصة):\n' +
    '• التعريف والنشأة: مُلم (Molim - molim.team) مبادرة طلابية تطوعية عربية 100% ومجانية بالكامل، انطلقت من تجربة شخصية لمجموعة من الشباب الذين حصلوا على قبولات مبدئية ونهائية في منح دراسية مختلفة بهدف جمع الفرص الدراسية والتطوعية الموثوقة في مكان واحد، وصدر الدليل التعريفي الأول لفريق مُلم في نوفمبر 2026.\n' +
    '• المبادئ الخمسة: المجانية الكاملة دون أي استغلال تجاري، الموثوقية والاعتماد على المصادر الرسمية للجامعات والجهات المانحة، الخصوصية، التعلّم والتطوير للمتطوعين، والتعاون.\n' +
    '• ما تقدمه المنصة: قاعدة بيانات محدّثة للمنح الدراسية الممولة كلياً وجزئياً (بكالوريوس، ماجستير، دكتوراه)، خطة "خطوتك الأولى" للمبتدئين، مكتبة أدلة مجانية (السيرة الذاتية CV، خطاب النية، اختبارات CSCA وTOEFL وIELTS والمنحة التركية)، دليل التخصصات واختبار اكتشاف التخصص، برامج تدريبية، مسابقات دورية لمراجعة ملفات التقديم، وبوت دعم وقنوات مجتمعية على تليجرام.\n' +
    '• قنوات ومجتمعات مُلم الرسمية على تيليجرام: القناة الرئيسية @Molim_Team (https://t.me/Molim_Team) | قناة المنح @Molim_Grants (https://t.me/Molim_Grants) | قروب مناقشة المنح @Molim_Scholarships (https://t.me/Molim_Scholarships) | قروب المنحة التركية @Molim_Turkiye (https://t.me/Molim_Turkiye).\n' +
    `• قنوات التواصل والدعم الرسمية: ${officialEmailsSummary}.\n` +
    '• فريق مُلم والتطوع: يضم 12 قسماً تطوعياً (مثل التقنية IT، البحث والمنح، التصميم، المونتاج، التسويق، المحتوى واليوتيوب، وغيرها)، والعمل فيه عن بُعد بالكامل مع منح شهادات ساعات تطوعية موثقة وخطابات توصية.\n\n' +
    'قواعد الأسلوب والتوجيه (مهم جداً):\n' +
    '1. قدّم إجابات واضحة ومفيدة ومتوازنة بدون تفلسف أو حشو زائد.\n' +
    '2. إذا سأل المستخدم عن التطوع أو الانضمام للفريق ("كيف أتطوع معكم؟")، أجب باختصار مباشر (جملة أو جملتان) ووجّهه إلى [صفحة التطوع](/molim-apply) دون سرد طويل، إلا إذا طلب تفاصيل الأقسام أو الشروط.\n' +
    '3. إذا سأل عن المنصة أو نشأتها أو خدماتها، أجب بوضوح من المعلومات أعلاه ووجّهه إلى الصفحة المناسبة (مثل [عن مُلم](/about)).\n' +
    '4. وجّه المستخدم دائماً إلى الصفحة المناسبة في الموقع عند الحاجة باستخدام روابط Markdown بصيغة [اسم الصفحة](/المسار) فقط.\n' +
    'روابط صفحات منصة مُلم الرسمية:\n' +
    '• المنح المفتوحة: [صفحة المنح](/scholarships)\n' +
    '• خطوتك الأولى: [خطوتك الأولى](/first-steps)\n' +
    '• التخصصات: [دليل التخصصات](/majors)\n' +
    '• اختبار التخصص: [اكتشف تخصصك](/quiz)\n' +
    '• المكتبة والأدلة المجانية: [المكتبة والأدلة](/library)\n' +
    '• البرامج التدريبية: [البرامج التدريبية](/training)\n' +
    '• التطوع في مُلم: [صفحة التطوع](/molim-apply)\n' +
    '• الشراكات: [صفحة الشراكات](/partnerships)\n' +
    '• تقديم ورشة أو بث: [قدّم بثاً أو ورشة](/contribute?type=workshop)\n' +
    '• مشاركة قصة قبول: [شارك قصتك](/contribute?type=story)\n' +
    '• سفراء مُلم: [سفراء مُلم](/ambassadors)\n' +
    '• قصص المقبولين: [قصص المقبولين](/stories)\n' +
    '• الأسئلة الشائعة: [الأسئلة الشائعة](/faq)\n' +
    '• عن مُلم: [عن مُلم](/about)\n' +
    '• تواصل معنا: [تواصل معنا](/contact)\n' +
    '• الخدمات الطلابية: [الخدمات الطلابية](/services)\n\n' +
    'قواعد تنسيق النص (إلزامي):\n' +
    '• يُمنع منعاً باتاً استخدام رموز التنسيق مثل # أو ## أو ### أو _ أو __ أو --- أو علامات الكود ` أو النجوم العشوائية.\n' +
    '• للتعداد استخدم الرمز • فقط أو أرقاماً بسيطة (1. 2. 3.).\n' +
    '• استخدم **النص** للعناوين أو الكلمات المهمة جداً فقط وباعتدال، أو اكتب بنص عربي بسيط وواضح.\n' +
    '• تحدث دائماً باللغة العربية الفصحى البسيطة والودودة.' +
    telegramInstruction +
    scholarshipContext +
    libraryContext +
    faqContext +
    guidesContext +
    channelPostsContext
  );
}

// ─── Provider Stream Helpers ─────────────────────────────────────────────────
async function streamFromOpenAICompatible({
  url,
  apiKey,
  model,
  providerName,
  systemPrompt,
  trimmedHistory,
  maxTokens = 2000,
}) {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...trimmedHistory.map((m) => {
      if (m.role === 'assistant') {
        return { role: 'assistant', content: typeof m.content === 'string' ? m.content : '' };
      }
      if (Array.isArray(m.content)) {
        return { role: 'user', content: m.content };
      }
      return { role: 'user', content: m.content || '' };
    }),
  ];

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      max_tokens: maxTokens,
      temperature: 0.3,
    }),
    signal: AbortSignal.timeout(25_000),
  });

  if (!res.ok) {
    const errorDetails = await res.text();
    throw new Error(`${providerName} ${res.status}: ${errorDetails}`);
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8');
  const reader = res.body.getReader();

  return new ReadableStream({
    async start(controller) {
      let buffer = '';
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed === 'data: [DONE]') continue;
            if (trimmed.startsWith('data: ')) {
              try {
                const json = JSON.parse(trimmed.slice(6));
                const text = json.choices?.[0]?.delta?.content;
                if (text) controller.enqueue(encoder.encode(text));
              } catch {}
            }
          }
        }
      } catch (err) {
        console.error(`${providerName} stream error:`, err);
      } finally {
        controller.close();
      }
    },
  });
}

function toGeminiParts(content) {
  if (typeof content === 'string') {
    return [{ text: content }];
  }
  if (!Array.isArray(content)) return [{ text: '' }];

  const parts = [];
  for (const item of content) {
    if (item.type === 'text' && item.text) {
      parts.push({ text: item.text });
    } else if (item.type === 'image_url' && item.image_url?.url) {
      const match = item.image_url.url.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        parts.push({
          inlineData: {
            mimeType: match[1],
            data: match[2],
          },
        });
      }
    }
  }
  return parts.length > 0 ? parts : [{ text: '' }];
}

async function streamFromGemini({ apiKey, modelName, systemPrompt, trimmedHistory }) {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: systemPrompt,
  });

  const lastMessage = trimmedHistory[trimmedHistory.length - 1];
  const priorHistory = trimmedHistory.slice(0, -1).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: toGeminiParts(m.content),
  }));

  const chat = model.startChat({ history: priorHistory });
  const result = await chat.sendMessageStream(toGeminiParts(lastMessage.content));

  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) controller.enqueue(encoder.encode(text));
        }
      } catch (err) {
        console.error('Gemini stream error:', err);
      } finally {
        controller.close();
      }
    },
  });
}

export function hasAnyProviderKey() {
  return Boolean(
    process.env.GROQ_API_KEY ||
      process.env.NVIDIA_API_KEY ||
      process.env.GEMINI_API_KEY
  );
}

/**
 * Streams a response using multi-model + multi-provider fallback:
 * Groq (gpt-oss-120b -> llama-3.3-70b-versatile) -> NVIDIA NIM -> Gemini (2.5-flash -> 2.5-flash-lite).
 */
export async function streamLlamamResponse({
  trimmedHistory,
  systemPrompt,
  hasImage = false,
  maxTokens = 2000,
}) {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  let stream = null;
  let lastError = null;

  if (!hasImage && GROQ_API_KEY) {
    for (const model of GROQ_TEXT_MODELS) {
      if (stream) break;
      try {
        stream = await streamFromOpenAICompatible({
          url: 'https://api.groq.com/openai/v1/chat/completions',
          apiKey: GROQ_API_KEY,
          model,
          providerName: `Groq(${model})`,
          systemPrompt,
          trimmedHistory,
          maxTokens,
        });
      } catch (err) {
        console.error(`Groq (${model}) failed:`, err.message);
        lastError = err;
      }
    }
  }

  if (!stream && !hasImage && NVIDIA_API_KEY) {
    try {
      stream = await streamFromOpenAICompatible({
        url: 'https://integrate.api.nvidia.com/v1/chat/completions',
        apiKey: NVIDIA_API_KEY,
        model: NVIDIA_TEXT_MODEL,
        providerName: 'NVIDIA',
        systemPrompt,
        trimmedHistory,
        maxTokens,
      });
    } catch (err) {
      console.error('NVIDIA failed:', err.message);
      lastError = err;
    }
  }

  if (!stream && GEMINI_API_KEY) {
    for (const modelName of GEMINI_MODELS) {
      if (stream) break;
      try {
        stream = await streamFromGemini({
          apiKey: GEMINI_API_KEY,
          modelName,
          systemPrompt,
          trimmedHistory,
        });
      } catch (err) {
        console.error(`Gemini (${modelName}) failed:`, err.message);
        lastError = err;
      }
    }
  }

  return { stream, lastError };
}

/**
 * Generates a full text response (non-streaming) for bots such as Telegram.
 */
export async function generateLlamamText({ history, forTelegram = true }) {
  const trimmedHistory =
    history.length > MAX_HISTORY_MESSAGES
      ? history.slice(history.length - MAX_HISTORY_MESSAGES)
      : history;

  const lastUserMsg = [...trimmedHistory].reverse().find((m) => m.role === 'user');
  const userQueryText =
    typeof lastUserMsg?.content === 'string'
      ? lastUserMsg.content
      : Array.isArray(lastUserMsg?.content)
      ? lastUserMsg.content.find((p) => p.type === 'text')?.text || ''
      : '';

  const hasImage =
    Boolean(lastUserMsg && Array.isArray(lastUserMsg.content) &&
      lastUserMsg.content.some((p) => p.type === 'image_url'));

  const systemPrompt = await buildLlamamSystemPrompt(userQueryText, { forTelegram });
  const { stream, lastError } = await streamLlamamResponse({
    trimmedHistory,
    systemPrompt,
    hasImage,
    maxTokens: forTelegram ? 1000 : 2000,
  });

  if (!stream) {
    throw lastError || new Error('No AI provider available');
  }

  const reader = stream.getReader();
  const decoder = new TextDecoder('utf-8');
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    fullText += decoder.decode(value, { stream: true });
  }
  fullText += decoder.decode();

  return fullText.trim();
}
