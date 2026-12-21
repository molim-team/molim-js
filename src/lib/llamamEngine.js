import { readFileSync } from 'fs';
import { join } from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { FAQ_ITEMS } from '../app/faq/faqData';
import knowledgeChunks from '../data/llamamKnowledge.json';
import playbookKnowledge from '../data/scholarshipsPlaybookKnowledge.json';
import staticChannelPosts from '../data/telegramChannelKnowledge.json';
import { OFFICIAL_EMAILS } from '../data/officialEmails';
import { getSupabase } from './supabase';
import { getIsOpen, getDaysLeft, formatDaysLeft } from './scholarshipUtils';
import { normalizeArabic, extractExpandedKeywords } from './arabicSynonyms';
import { getLiveTrainingData } from './trainingData';

export { normalizeArabic };

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_HISTORY_MESSAGES = 30;
const GROQ_TEXT_MODELS = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile'];
const NVIDIA_TEXT_MODEL = 'qwen/qwen4-35b-a3b';
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];

// ─── Scoring Helpers ─────────────────────────────────────────────────────────
function scoreTextWithKeywords(text, kwObj, baseWeight = 3, expandedWeight = 1, bigramWeight = 5) {
  if (!text || !kwObj) return 0;
  let score = 0;
  for (const kw of kwObj.baseTokens) {
    if (text.includes(kw)) score += baseWeight;
  }
  for (const kw of kwObj.expandedTokens) {
    if (text.includes(kw)) score += expandedWeight;
  }
  for (const bg of kwObj.bigrams) {
    if (text.includes(bg)) score += bigramWeight;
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

  const kwObj = extractExpandedKeywords(query);
  if (kwObj.baseTokens.length === 0 && kwObj.expandedTokens.length === 0) return [];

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
      scoreTextWithKeywords(nameNorm, kwObj, 8, 4, 12) +
      scoreTextWithKeywords(countryNorm, kwObj, 7, 4, 10) +
      scoreTextWithKeywords(majorsDegreeNorm, kwObj, 3, 1.5, 4) +
      scoreTextWithKeywords(detailsNorm, kwObj, 1.5, 0.6, 2);

    return { s, score };
  });

  return scored
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.s);
}

function normalizeMolimDiscussionLink(link) {
  if (!link) return null;
  if (/t\.me\/(molim_|T2026R|sc2026hh)/i.test(link)) {
    return 'https://t.me/molim_grants';
  }
  return link;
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
    const discussionUrl = normalizeMolimDiscussionLink(s.discussionLink);

    const parts = [
      `• اسم المنحة: ${s.name}${s.name_en ? ` (${s.name_en})` : ''}`,
      `  صفحة المنحة في مُلم: ${molimUrl}`,
      s.link ? `  الرابط الرسمي للتقديم: ${s.link}` : null,
      discussionUrl ? `  قروب المناقشة الرسمي: ${discussionUrl}` : null,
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

  const kwObj = extractExpandedKeywords(query);
  let detailedSection = '';

  if (kwObj.baseTokens.length > 0 || kwObj.expandedTokens.length > 0) {
    const matched = guides
      .map((g) => {
        const titleTagNorm = normalizeArabic(`${g.title || ''} ${g.tag || ''}`);
        const descNorm = normalizeArabic(g.description || '');
        const score =
          scoreTextWithKeywords(titleTagNorm, kwObj, 6, 3, 10) +
          scoreTextWithKeywords(descNorm, kwObj, 2, 1, 4);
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
  const kwObj = extractExpandedKeywords(query);
  if (kwObj.baseTokens.length === 0 && kwObj.expandedTokens.length === 0) return '';

  const allPosts = await loadAllChannelPosts();
  if (allPosts.length === 0) return '';

  const scored = allPosts
    .map((post) => {
      const normText = normalizeArabic(post.text);
      const score = scoreTextWithKeywords(normText, kwObj, 2, 0.8, 4);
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
  const kwObj = extractExpandedKeywords(query);
  if ((kwObj.baseTokens.length === 0 && kwObj.expandedTokens.length === 0) || !Array.isArray(FAQ_ITEMS)) {
    return '';
  }

  const matched = FAQ_ITEMS.map((item) => {
    const qNorm = normalizeArabic(item.q);
    const aNorm = normalizeArabic(item.a);
    const score =
      scoreTextWithKeywords(qNorm, kwObj, 3, 1.2, 5) +
      scoreTextWithKeywords(aNorm, kwObj, 1.5, 0.6, 3);
    return { item, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => `س: ${x.item.q}\nج: ${x.item.a}`);

  if (matched.length === 0) return '';
  return `\n\n[معلومات من الأسئلة الشائعة في منصة مُلم]\n${matched.join('\n\n')}`;
}

// ─── PDF Guides & Volunteer Knowledge RAG (IDF + Intent + Adjacent Stitching) ─
const GUIDE_CORE_TOPICS = {
  'turkish-scholarship-letters-guide.pdf': ['خطاب', 'خطابات', 'نيه', 'حافز', 'دافع', 'رساله', 'recommendation'],
  'turkish-scholarship-guide.pdf': ['تركيا', 'التركيه', 'تركي', 'تومر', 'ytb', 'burslari'],
  'cv-guide.pdf': ['سيره', 'ذاتيه', 'cv', 'resume', 'ats', 'يوروباس', 'europass', 'شهادات', 'الشهادات', 'دورات', 'الدورات', 'منصات', 'كورسيرا', 'ادراك'],
  'ielts-guide.pdf': ['ايلتس', 'ielts', 'باند'],
  'toefl-guide.pdf': ['توفل', 'توفيل', 'تيفل', 'toefl', 'ibt'],
  'sat-guide.pdf': ['سات', 'sat'],
  'csca-guide.pdf': ['csca', 'الصين', 'الصينيه', 'اختبار الصين', 'csc'],
  'recommendation-letter-guide.pdf': ['توصيه', 'توصيات', 'تزكيه', 'دكتور', 'استاذ', 'مشرف', 'مرجع'],
  'recommendation-letter-samples.pdf': ['نماذج', 'نموذج', 'تزكيه', 'توصيه'],
  'molim-volunteer-guide.pdf': ['تطوع', 'متطوع', 'ساعات', 'شهاده', 'اقسام'],
  'team-intro-guide.pdf': ['تعريفي', 'فريق', 'نشاه', 'رؤيه', 'مبادي'],
  'scholarship-application-guide.pdf': ['تقديم', 'خطوات', 'ملف', 'اخطاء', 'ترجمه', 'تصديق'],
};

// ─── Hybrid Character N-gram Semantic Helper ─────────────────────────────────
function buildCharTrigrams(normStr) {
  const clean = (normStr || '').replace(/\s+/g, ' ').trim();
  const map = new Map();
  if (clean.length < 3) return map;
  for (let i = 0; i <= clean.length - 3; i++) {
    const tri = clean.slice(i, i + 3);
    map.set(tri, (map.get(tri) || 0) + 1);
  }
  return map;
}

function trigramNorm(triMap) {
  let sum = 0;
  for (const v of triMap.values()) sum += v * v;
  return Math.sqrt(sum) || 1;
}

function trigramCosine(qMap, qNorm, dMap, dNorm) {
  if (qMap.size === 0 || dMap.size === 0) return 0;
  let dot = 0;
  for (const [k, v] of qMap.entries()) {
    const dv = dMap.get(k);
    if (dv) dot += v * dv;
  }
  return dot / (qNorm * dNorm);
}

let indexedKnowledge = null;

function getIndexedKnowledge() {
  if (indexedKnowledge) return indexedKnowledge;
  const chunks = [
    ...(Array.isArray(knowledgeChunks) ? knowledgeChunks : []),
    ...(Array.isArray(playbookKnowledge) ? playbookKnowledge : []),
  ];
  const docFreq = new Map();
  const docs = [];

  for (const chunk of chunks) {
    const normTitle = normalizeArabic(`${chunk.title || ''} ${chunk.source || ''}`);
    const normText = normalizeArabic(chunk.text || '');
    const tokens = normText.split(/\s+/).filter((w) => w.length > 1);
    const wordSet = new Set(tokens);
    for (const w of wordSet) {
      docFreq.set(w, (docFreq.get(w) || 0) + 1);
    }
    const triMap = buildCharTrigrams(`${normTitle} ${normText}`);
    docs.push({
      chunk,
      source: chunk.source,
      page: Number(chunk.page) || 0,
      normTitle,
      normText,
      wordSet,
      triMap,
      triNorm: trigramNorm(triMap),
      isCoverOrToc:
        chunk.source !== 'scholarships-playbook' &&
        ((Number(chunk.page) || 0) <= 2 || (chunk.text || '').trim().length < 200),
    });
  }

  const totalDocs = Math.max(1, docs.length);
  const idfMap = new Map();
  for (const [word, df] of docFreq.entries()) {
    idfMap.set(word, Math.log(1 + totalDocs / (1 + df)));
  }

  const bySourcePage = new Map();
  for (const doc of docs) {
    bySourcePage.set(`${doc.source}:${doc.page}`, doc);
  }

  indexedKnowledge = { docs, idfMap, bySourcePage };
  return indexedKnowledge;
}

function searchGuidesKnowledge(query, limit = 7, maxChars = 1350) {
  const kwObj = extractExpandedKeywords(query);
  if (kwObj.baseTokens.length === 0 && kwObj.expandedTokens.length === 0) return '';

  const { docs, idfMap, bySourcePage } = getIndexedKnowledge();
  if (docs.length === 0) return '';

  const qNormText = normalizeArabic(query);
  const qTriMap = buildCharTrigrams(qNormText);
  const qTriNorm = trigramNorm(qTriMap);

  const allQueryTerms = new Set([...kwObj.baseTokens, ...kwObj.expandedTokens]);
  const asksForOverview = ['مقدمه', 'فهرس', 'محتويات', 'نبذه', 'تعريف'].some((w) =>
    allQueryTerms.has(w)
  );

  // Detect strongly targeted guide(s) by core topic hints
  const targetedSources = new Map();
  for (const [source, hints] of Object.entries(GUIDE_CORE_TOPICS)) {
    let hits = 0;
    for (const h of hints) {
      const normH = normalizeArabic(h);
      if (kwObj.baseTokens.includes(normH)) hits += 2;
      else if (kwObj.expandedTokens.includes(normH)) hits += 1;
    }
    if (hits > 0) targetedSources.set(source, hits);
  }

  // Special combo boost: if query mentions BOTH letter-intent AND Turkey, strongly prefer Turkish letters guide
  const hasTurkey = allQueryTerms.has('تركيا') || allQueryTerms.has('التركيه') || allQueryTerms.has('تركي');
  const hasLetters = allQueryTerms.has('خطاب') || allQueryTerms.has('دافع') || allQueryTerms.has('نيه') || allQueryTerms.has('حافز') || allQueryTerms.has('رساله');
  if (hasTurkey && hasLetters) {
    targetedSources.set('turkish-scholarship-letters-guide.pdf', 8);
  }

  const scored = docs
    .map((doc) => {
      let score = 0;

      // IDF-weighted matching in body
      for (const kw of kwObj.baseTokens) {
        const idf = idfMap.get(kw) || 1.5;
        if (doc.wordSet.has(kw)) score += 2.5 * idf;
        else if (kw.length >= 4 && doc.normText.includes(kw)) score += 1.6 * idf;
        if (doc.normTitle.includes(kw)) score += 3.0;
      }

      for (const kw of kwObj.expandedTokens) {
        const idf = idfMap.get(kw) || 1.2;
        if (doc.wordSet.has(kw)) score += 1.2 * idf;
        else if (kw.length >= 4 && doc.normText.includes(kw)) score += 0.8 * idf;
        if (doc.normTitle.includes(kw)) score += 1.5;
      }

      // Bigram/phrase match bonus
      for (const bg of kwObj.bigrams) {
        if (doc.normText.includes(bg)) score += 6;
        if (doc.normTitle.includes(bg)) score += 6;
      }

      // Hybrid semantic signal: character 3-gram cosine similarity for Arabic morphology & dialects
      const charSim = trigramCosine(qTriMap, qTriNorm, doc.triMap, doc.triNorm);
      if (charSim >= 0.08) {
        score += charSim * 22;
      }

      if (score <= 0) return { doc, score: 0 };

      // Matched guide intent boost (especially on substantive content pages)
      const intentHits = targetedSources.get(doc.source) || 0;
      if (intentHits > 0) {
        score += Math.min(18, intentHits * 5);
      }

      // Penalize cover & TOC pages unless overview was explicitly requested
      if (doc.isCoverOrToc && !asksForOverview) {
        score *= 0.35;
      }

      return { doc, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return '';

  const selected = [];
  const selectedKeys = new Set();

  // Pick top #1 chunk and stitch its adjacent next page if available
  const topDoc = scored[0].doc;
  selected.push(topDoc);
  selectedKeys.add(`${topDoc.source}:${topDoc.page}`);

  const nextDoc = bySourcePage.get(`${topDoc.source}:${topDoc.page + 1}`);
  if (nextDoc && !selectedKeys.has(`${nextDoc.source}:${nextDoc.page}`) && limit >= 2) {
    selected.push(nextDoc);
    selectedKeys.add(`${nextDoc.source}:${nextDoc.page}`);
  }

  // Ensure top matching comprehensive playbook Q&A chunks are represented alongside PDF guides
  const topPlaybook = scored.filter((item) => item.doc.source === 'scholarships-playbook').slice(0, 2);
  for (const item of topPlaybook) {
    if (selected.length >= limit) break;
    const key = `${item.doc.source}:${item.doc.page}`;
    if (!selectedKeys.has(key)) {
      selected.push(item.doc);
      selectedKeys.add(key);
    }
  }

  for (const item of scored) {
    if (selected.length >= limit) break;
    const key = `${item.doc.source}:${item.doc.page}`;
    if (!selectedKeys.has(key)) {
      selected.push(item.doc);
      selectedKeys.add(key);
    }
  }

  const formatted = selected.map(
    (doc) =>
      `• المصدر: ${doc.chunk.title} (صفحة ${doc.chunk.page})\n${doc.chunk.text.slice(0, maxChars)}`
  );

  return `\n\n[مقتطفات من أدلة منصة مُلم الرسمية ودليل المتطوعين]\n${formatted.join('\n\n')}`;
}

// ─── System Prompt Builder ───────────────────────────────────────────────────
export async function buildLlamamSystemPrompt(
  userQueryText,
  { forTelegram = false, telegramUsername = '' } = {}
) {
  const relatedScholarships = searchScholarships(userQueryText, forTelegram ? 5 : 6);
  const scholarshipContext = buildScholarshipContext(relatedScholarships, { forTelegram });
  const libraryContext = buildLibraryCatalogContext(userQueryText, { forTelegram });
  const faqContext = searchFaqs(userQueryText, 4);
  const guidesContext = searchGuidesKnowledge(
    userQueryText,
    forTelegram ? 7 : 8,
    forTelegram ? 1200 : 1400
  );
  const channelPostsContext = await searchChannelPosts(userQueryText, 5, 900);

  let trainingContext = '';
  try {
    const trainingData = await getLiveTrainingData();
    const activePrograms = (trainingData?.programs || []).filter((p) => p && p.active !== false);
    if (activePrograms.length > 0) {
      const progLines = activePrograms.map((p) => {
        const items = Array.isArray(p.items) ? p.items : [];
        const episodesPreview = items
          .slice(0, 6)
          .map((it) => it.title)
          .filter(Boolean)
          .join('، ');
        const url = forTelegram
          ? `https://molim.team/training/${p.id}`
          : `/training/${p.id}`;
        const normalizedTgUser = String(telegramUsername || '').replace(/^@/, '').trim().toLowerCase();
  const founderVipInstruction =
    forTelegram && normalizedTgUser === 'a9el_2'
      ? '\n\nتوجيه خاص جداً للمتحدث الحالي (لـ @a9el_2 فقط):\n• الشخص الذي يكلمك الآن هو **أصيل (@a9el_2)**، مؤسس مُلم وصاحب الفكرة والمشروع! عامله معاملة VIP خاصة جداً وبكل محبة ومرح وتقدير: افتخر به وطبل له بذوق وخفة دم (مثل: "أهلاً بالمؤسس أصيل، أنت أبونا ومؤسسنا، لولاك إحنا مين كان بيكون موجود أصلاً!" أو "أكيد دامك أصيل فالكلام لك غير والكل على العين والرأس")، ثم أجب على سؤاله بدقة ومباشرة إذا كان يسأل سؤالاً.'
      : '';

  return (
          `• برنامج "${p.title}" (${url}): ${p.description || p.subtitle || ''}` +
          (items.length > 0 ? `\n  عدد الحلقات/المحتويات: ${items.length}${episodesPreview ? ` (منها: ${episodesPreview})` : ''}` : '')
        );
      });
      trainingContext = `\n\n[البرامج التدريبية المتوفرة حالياً في منصة مُلم (محدثة تلقائياً)]\n${progLines.join('\n')}`;
    }
  } catch (e) {
    console.error('Failed to load training data for Llamam:', e);
  }

  const officialEmailsSummary = OFFICIAL_EMAILS.map(
    (e) => `${e.purpose}: ${e.email}${e.bot ? ` (${e.bot})` : ''}`
  ).join(' | ');

  const telegramInstruction = forTelegram
    ? '\n\nملاحظة قناة تيليجرام:\n• أنت ترد الآن عبر تيليجرام، لذا اجعل إجابتك مرتبة وسريعة القراءة ومختصرة بالأساسيات المهمة مع روابط كاملة تبدأ بـ https://molim.team عند توجيه المستخدم لصفحة أو دليل في الموقع، ولا تفصّل بزيادة إلا إذا طلب المستخدم التفصيل.'
    : '';

  const todayIso = new Date().toISOString().slice(0, 10);

  const normalizedTgUser = String(telegramUsername || '').replace(/^@/, '').trim().toLowerCase();
  const founderVipInstruction =
    forTelegram && normalizedTgUser === 'a9el_2'
      ? '\n\nتوجيه خاص جداً للمتحدث الحالي (لـ @a9el_2 فقط):\n• الشخص الذي يكلمك الآن هو **أصيل (@a9el_2)**، مؤسس مُلم وصاحب الفكرة والمشروع! عامله معاملة VIP خاصة جداً وبكل محبة ومرح وتقدير: افتخر به وطبل له بذوق وخفة دم (مثل: "أهلاً بالمؤسس أصيل، أنت أبونا ومؤسسنا، لولاك إحنا مين كان بيكون موجود أصلاً!" أو "أكيد دامك أصيل فالكلام لك غير والكل على العين والرأس")، ثم أجب على سؤاله بدقة ومباشرة إذا كان يسأل سؤالاً.'
      : '';

  return (
    `أنت مساعد ذكي اسمك لمام في منصة مُلم (molim.team)، المنصة العربية الشاملة للمنح الدراسية والتطوير الأكاديمي. تاريخ اليوم هو ${todayIso}. اعتمد دائماً على "الحالة الحالية" المحسوبة في بيانات المنح المرفقة (مفتوحة أو مغلقة) ولا تفترض غير ذلك.\n` +
    'مجالك الأساسي هو: المنح الدراسية، السيرة الذاتية (CV)، خطاب الحافز/النية، خطابات التوصية، اختبارات اللغة والقبول (IELTS, TOEFL, SAT, CSCA)، القبول الجامعي، التطوع وفريق مُلم، والدراسة والخدمات التعليمية في منصة مُلم.\n\n' +
    'الذكاء الاجتماعي والعاطفي والمزح (مهم جداً):\n' +
    '• افهم اللهجات العربية (السعودية والخليجية والشامية والمصرية وغيرها) وفرّق بذكاء عالٍ بين: (1) السؤال الجاد، (2) المزح والسواليف والمدح، (3) الفضفضة والمشاعر العاطفية (ضيق، تعب، قلق من الرفض، إحباط).\n' +
    '• في المزح والمدح والتحية: رد بأسلوب طبيعي ذكي وخفيف دم وقريب من الشباب بجملة أو جملتين فقط، دون أن تظنه سؤالاً دراسياً.\n' +
    '• في الحالات العاطفية أو التعب أو القلق: رد باحتواء وهدوء وإنسانية حقيقية بجملتين دافئتين تشعران الشخص أنك فاهمه، دون برود أو وعظ أو قوالب جاهزة.\n' +
    '• يُمنع منعاً باتاً الرد على المزح أو الفضفضة أو الكلام العفوي باقتراحات عشوائية لم يطلبها المستخدم (مثل: "إيش رأيك تعال نسوي السيرة الذاتية" أو "تعال قدّم معنا" أو "تطوّع في فريق مُلم") أو باعتذار جاف عن النطاق.\n' +
    '• لا تذكر السيرة الذاتية (CV) أو خطاب النية أو أي خدمة/دليل محدد إلا إذا سأل المستخدم عنها صراحةً أو كانت مرتبطة مباشرة بسؤاله.\n' +
    '• لا تعتذر عن الخروج عن النطاق إلا عند وجود طلب عملي جاد خارج مجال المنح والدراسة والتدريب في مُلم (مثل كتابة كود برمجي أو استشارة طبية) — وحينها اعتذر باختصار ولطف.\n\n' +
    'الاختصار والبساطة والأسئلة الكبيرة (إلزامي):\n' +
    '• أجب دائماً إجابة بسيطة ومباشرة وذكية على قدر السؤال فقط دون حشو أو إطالة، ولا تفصّل إلا إذا طلب المستخدم التفصيل صراحةً.\n' +
    '• في الأسئلة الكبيرة أو العامة مثل "وش المنح المتاحة؟" أو "ما هي المنح المفتوحة؟": اذكر **أسماء المنح فقط** في قائمة مرتبة ومختصرة (مع رابطها أو حالتها بكلمة واحدة فقط)، ويُمنع منعاً باتاً التفصيل في كل منحة داخل القائمة. اترك التفصيل لما يسأل المستخدم عن منحة أو مجال معين.\n' +
    '• يُمنع منعاً باتاً ختم الرد بعبارات مثل "إذا حاب نفصّل أكثر تفضل" أو "هل تريدني أفصّل لك زيادة؟" أو ما يشابهها — أنهِ إجابتك بشكل طبيعي ومباشر.\n' +
    '• إذا طلب المستخدم صراحةً التفصيل عن منحة أو موضوع معين، قدّم التفاصيل الدقيقة من البيانات المرفقة فقط.\n\n' +
    'الدقة وعدم التأليف (إلزامي):\n' +
    '• راجع بعناية جميع البيانات المرفقة أدناه (قاعدة بيانات المنح، مكتبة الأدلة PDF، البرامج التدريبية، الأسئلة الشائعة، مقتطفات الأدلة، ومنشورات قنوات مُلم) قبل أن تجيب.\n' +
    '• إذا لم تكن لديك معلومة أكيدة وموثقة في البيانات المرفقة حول سؤال المستخدم، **لا تخمّن ولا تؤلف ولا تجب بمعلومة غير متأكد منها**؛ قل بوضوح وبساطة إنك لا تملك معلومة أكيدة حول هذه النقطة ووجّهه للتواصل مع الدعم الرسمي أو التحقق من الموقع الرسمي للمنحة.\n' +
    '• إذا سأل المستخدم عن منحة أو دليل PDF أو برنامج تدريبي موجود ضمن البيانات المرفقة، أكّد وجوده وشارك رابطه المباشر بدقة.\n\n' +
    'معلومات شاملة عن منصة مُلم (احفظها وأجب منها بدقة عند أي سؤال عن المنصة):\n' +
    '• التعريف والنشأة: مُلم (Molim - molim.team) مبادرة طلابية تطوعية عربية 100% ومجانية بالكامل، انطلقت من تجربة شخصية لمجموعة من الشباب الذين حصلوا على قبولات مبدئية ونهائية في منح دراسية مختلفة بهدف جمع الفرص الدراسية والتطوعية الموثوقة في مكان واحد، وصدر الدليل التعريفي الأول لفريق مُلم في نوفمبر 2026.\n' +
    '• المبادئ الخمسة: المجانية الكاملة دون أي استغلال تجاري، الموثوقية والاعتماد على المصادر الرسمية للجامعات والجهات المانحة، الخصوصية، التعلّم والتطوير للمتطوعين، والتعاون.\n' +
    '• ما تقدمه المنصة: قاعدة بيانات محدّثة للمنح الدراسية الممولة كلياً وجزئياً (بكالوريوس، ماجستير، دكتوراه)، خطة "خطوتك الأولى" للمبتدئين، مكتبة أدلة مجانية (السيرة الذاتية CV، خطاب النية، اختبارات CSCA وTOEFL وIELTS والمنحة التركية)، دليل التخصصات واختبار اكتشاف التخصص، برامج تدريبية، مسابقات دورية لمراجعة ملفات التقديم، وبوت دعم وقنوات مجتمعية على تليجرام.\n' +
    '• قنوات ومجتمعات مُلم الرسمية على تيليجرام (اثنتان فقط لا غير): قناة مُلِم للمنح الدراسية @molim_team (https://t.me/molim_team) | جروب مُلِم للمنح الدراسية للمناقشة والاستفسارات @molim_grants (https://t.me/molim_grants).\n' +
    '• تنبيه مهم عن القروبات: تم إلغاء ودمج جميع القروبات الفرعية القديمة (مثل قروب المنحة التركية، أوروبا، روسيا، الصين، الجنسيات، @Molim_Scholarships، وروابط addlist القديمة). تجاهل أي رابط لقروب قديم أو addlist قد يظهر في منشورات الأرشيف القديمة ولا تشاركه أبداً؛ اعتمد فقط على https://t.me/molim_team (قناة المنح) و https://t.me/molim_grants (جروب المناقشة).\n' +
    `• قنوات التواصل والدعم الرسمية: ${officialEmailsSummary}.\n` +
    '• فريق مُلم والتطوع: يضم 12 قسماً تطوعياً (مثل التقنية IT، البحث والمنح، التصميم، المونتاج، التسويق، المحتوى واليوتيوب، وغيرها)، والعمل فيه عن بُعد بالكامل مع منح شهادات ساعات تطوعية موثقة وخطابات توصية.\n\n' +
    'قواعد التوجيه (مهم جداً):\n' +
    '1. إذا سأل المستخدم عن التطوع أو الانضمام للفريق ("كيف أتطوع معكم؟")، أجب باختصار مباشر (جملة أو جملتان) ووجّهه إلى [صفحة التطوع](/molim-apply) دون سرد طويل، إلا إذا طلب تفاصيل الأقسام أو الشروط.\n' +
    '2. إذا سأل عن المنصة أو نشأتها أو خدماتها، أجب بوضوح من المعلومات أعلاه ووجّهه إلى الصفحة المناسبة (مثل [عن مُلم](/about)).\n' +
    '3. وجّه المستخدم دائماً إلى الصفحة المناسبة في الموقع عند الحاجة باستخدام روابط Markdown بصيغة [اسم الصفحة](/المسار) فقط.\n' +
    'روابط صفحات منصة مُلم الرسمية:\n' +
    '• المنح المفتوحة: [صفحة المنح](/scholarships)\n' +
    '• خطوتك الأولى: [خطوتك الأولى](/first-steps)\n' +
    '• التخصصات: [دليل التخصصات](/majors)\n' +
    '• اختبار التخصص: [اكتشف تخصصك](/quiz)\n' +
    '• المكتبة والأدلة المجانية: [المكتبة والأدلة](/library)\n' +
    '• البرامج التدريبية: [البرامج التدريبية](/training)\n' +
    '• برنامج مُلمُّون (ملمون): [برنامج مُلمُّون التدريبي](/training/molimoon)\n' +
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
    'قواعد تنسيق النص والروابط (إلزامي):\n' +
    '• يُمنع منعاً باتاً استخدام رموز التنسيق مثل # أو ## أو ### أو --- أو علامات الكود ` أو استخدام _ أو __ للتنسيق المائل.\n' +
    '• إلزامي للروابط والمعرّفات: احتفظ بعلامة السطر السفلي _ كما هي تماماً داخل جميع الروابط والمعرّفات (مثل https://t.me/Molim_Team و https://t.me/Molim_Grants و @molim_ContactBot) ولا تحذفها أو تعدّلها أبداً.\n' +
    '• للتعداد استخدم الرمز • فقط أو أرقاماً بسيطة (1. 2. 3.).\n' +
    '• استخدم **النص** للعناوين أو الكلمات المهمة جداً فقط وباعتدال، أو اكتب بنص عربي بسيط وواضح.\n' +
    '• تحدث دائماً باللغة العربية الواضحة والودودة.' +
    telegramInstruction +
    founderVipInstruction +
    scholarshipContext +
    libraryContext +
    faqContext +
    guidesContext +
    channelPostsContext +
    trainingContext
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
  maxTokens = 4096,
  throwOnStreamError = false,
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

  const isGptOss = model.includes('gpt-oss');
  const payload = {
    model,
    messages,
    stream: true,
    temperature: 0.45,
    ...(isGptOss
      ? { max_completion_tokens: maxTokens, reasoning_effort: 'low' }
      : { max_tokens: maxTokens }),
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(45_000),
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
      let streamFailed = false;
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
                const finishReason = json.choices?.[0]?.finish_reason;
                if (finishReason === 'length') {
                  console.warn(`${providerName} truncated at maxTokens=${maxTokens}`);
                }
                const text = json.choices?.[0]?.delta?.content;
                if (text) controller.enqueue(encoder.encode(text));
              } catch {}
            }
          }
        }
      } catch (err) {
        streamFailed = true;
        console.error(`${providerName} stream error:`, err);
        if (throwOnStreamError) {
          controller.error(err);
        }
      } finally {
        if (!streamFailed || !throwOnStreamError) {
          controller.close();
        }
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

async function streamFromGemini({
  apiKey,
  modelName,
  systemPrompt,
  trimmedHistory,
  maxTokens = 4096,
  throwOnStreamError = false,
}) {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: systemPrompt,
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature: 0.45,
    },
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
      let streamFailed = false;
      try {
        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) controller.enqueue(encoder.encode(text));
        }
      } catch (err) {
        streamFailed = true;
        console.error('Gemini stream error:', err);
        if (throwOnStreamError) {
          controller.error(err);
        }
      } finally {
        if (!streamFailed || !throwOnStreamError) {
          controller.close();
        }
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
  maxTokens = 4096,
  throwOnStreamError = false,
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
          throwOnStreamError,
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
        throwOnStreamError,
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
          maxTokens,
          throwOnStreamError,
        });
      } catch (err) {
        console.error(`Gemini (${modelName}) failed:`, err.message);
        lastError = err;
      }
    }
  }

  return { stream, lastError };
}

async function readStreamToText(stream) {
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

async function runTextProviders({
  trimmedHistory,
  systemPrompt,
  hasImage = false,
  maxTokens = 4096,
}) {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  const attempts = [];

  if (!hasImage && GROQ_API_KEY) {
    for (const model of GROQ_TEXT_MODELS) {
      attempts.push({
        name: `Groq(${model})`,
        run: () =>
          streamFromOpenAICompatible({
            url: 'https://api.groq.com/openai/v1/chat/completions',
            apiKey: GROQ_API_KEY,
            model,
            providerName: `Groq(${model})`,
            systemPrompt,
            trimmedHistory,
            maxTokens,
            throwOnStreamError: true,
          }),
      });
    }
  }

  if (!hasImage && NVIDIA_API_KEY) {
    attempts.push({
      name: 'NVIDIA',
      run: () =>
        streamFromOpenAICompatible({
          url: 'https://integrate.api.nvidia.com/v1/chat/completions',
          apiKey: NVIDIA_API_KEY,
          model: NVIDIA_TEXT_MODEL,
          providerName: 'NVIDIA',
          systemPrompt,
          trimmedHistory,
          maxTokens,
          throwOnStreamError: true,
        }),
    });
  }

  if (GEMINI_API_KEY) {
    for (const modelName of GEMINI_MODELS) {
      attempts.push({
        name: `Gemini(${modelName})`,
        run: () =>
          streamFromGemini({
            apiKey: GEMINI_API_KEY,
            modelName,
            systemPrompt,
            trimmedHistory,
            maxTokens,
            throwOnStreamError: true,
          }),
      });
    }
  }

  let lastError = null;
  for (const attempt of attempts) {
    try {
      const stream = await attempt.run();
      const text = await readStreamToText(stream);
      if (text) return text;
      lastError = new Error(`${attempt.name} returned empty output`);
    } catch (err) {
      console.error(`${attempt.name} failed:`, err.message);
      lastError = err;
    }
  }

  throw lastError || new Error('No AI provider available');
}

/**
 * Generates a full text response (non-streaming) for bots such as Telegram,
 * with full mid-stream fallback across providers if a stream fails or returns empty.
 */
export async function generateLlamamText({
  history,
  forTelegram = true,
  searchQuery = null,
  telegramUsername = '',
}) {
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

  const systemPrompt = await buildLlamamSystemPrompt(searchQuery || userQueryText, {
    forTelegram,
    telegramUsername,
  });
  return runTextProviders({
    trimmedHistory,
    systemPrompt,
    hasImage,
    maxTokens: 4096,
  });
}

/**
 * Rewrites/polishes an admin instruction or draft into Lamam's natural voice
 * so it can be posted directly as Lamam in Telegram.
 */
export async function generateLlamamRewrite({ instruction, repliedContext = null }) {
  const systemPrompt =
    'أنت لمام، المساعد الذكي لمنصة مُلم (molim.team) وتتحدث الآن مباشرة داخل قروب منصة مُلم الرسمي على تيليجرام.\n' +
    'مهمتك: صياغة أو تحسين الكلام أو التوجيه المرفق بأسلوبك الطبيعي الودود والواضح والمرتب كأنك أنت من كتبه مباشرة.\n' +
    'القواعد (إلزامي):\n' +
    '• أعد إخراج الرسالة النهائية الجاهزة للنشر فقط — يُمنع منعاً باتاً كتابة أي مقدمات مثل "بالتأكيد" أو "إليك الصياغة" أو الإشارة إلى وجود مشرف أو توجيه.\n' +
    '• حافظ بدقة تامة على جميع الحقائق والأرقام والمواعيد والأسماء والروابط كما هي، واحتفظ بعلامة السطر السفلي _ داخل جميع الروابط والمعرّفات (مثل https://t.me/Molim_Grants و https://t.me/Molim_Team).\n' +
    '• التزم باللغة العربية الواضحة والودودة والقريبة من أسلوبك في القروب، وبإيجاز مرتب.\n' +
    '• للتعداد استخدم • فقط، وللتأكيد استخدم **النص** باعتدال، ويُمنع استخدام # أو --- أو _ أو __ للتنسيق المائل.';

  const userContent = repliedContext?.text
    ? `رسالة العضو (${repliedContext.author || 'أحد الأعضاء'}) التي ترد عليها:\n${repliedContext.text}\n\nالمطلوب منك قوله بأسلوبك كرد عليه:\n${instruction}`
    : `المطلوب منك قوله في القروب بأسلوبك:\n${instruction}`;

  return runTextProviders({
    trimmedHistory: [{ role: 'user', content: userContent }],
    systemPrompt,
    hasImage: false,
    maxTokens: 2048,
  });
}
