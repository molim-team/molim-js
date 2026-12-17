import { getIsOpen } from '@/lib/scholarshipUtils';

const SEPARATOR = '══════════ ◈ ══════════';
const OFFICIAL_CHANNEL_URL = 'https://t.me/molim_team';
const OFFICIAL_GROUP_URL = 'https://t.me/molim_grants';

/**
 * تحويل كود الدولة (ISO-2) إلى رمز العلم التعبيري (Emoji).
 */
function isoToFlagEmoji(iso) {
  if (!iso || iso.length !== 2) return '🌍';
  const upper = iso.toUpperCase();
  const c0 = upper.charCodeAt(0);
  const c1 = upper.charCodeAt(1);
  if (c0 < 65 || c0 > 90 || c1 < 65 || c1 > 90) return '🌍';
  return String.fromCodePoint(0x1f1e6 + (c0 - 65), 0x1f1e6 + (c1 - 65));
}

/**
 * استخراج علم الدولة كإيموجي سواءً كان مخزناً كرابط flagcdn أو كإيموجي مباشر.
 */
export function getCountryFlagEmoji(flag) {
  if (!flag || typeof flag !== 'string') return '🌍';
  const trimmed = flag.trim();
  if (!trimmed) return '🌍';

  const isoMatch = trimmed.match(/\/(?:w\d+\/)?([a-z]{2})\.(?:png|svg|webp|jpg)/i);
  if (isoMatch) {
    return isoToFlagEmoji(isoMatch[1]);
  }

  if (!trimmed.startsWith('http') && !trimmed.includes('/')) {
    return trimmed;
  }

  return '🌍';
}

function normalizeUrlForCompare(url) {
  return String(url || '')
    .trim()
    .toLowerCase()
    .replace(/\/+$/, '');
}

function cleanText(val) {
  return typeof val === 'string' ? val.trim() : '';
}

/**
 * تنسيق نص مشاركة المنحة وفق نموذج فريق مُلِم المعتمد.
 */
export function formatScholarshipShareText(s, pageUrl = '') {
  if (!s) return '';

  const flagEmoji = getCountryFlagEmoji(s.flag);
  const nameAr = cleanText(s.name);
  const nameEn = cleanText(s.name_en);
  const titleLine =
    nameAr && nameEn
      ? `${flagEmoji} ${nameAr} | ${nameEn}`
      : `${flagEmoji} ${nameAr || nameEn || 'منحة دراسية'}`;

  const sections = [titleLine];

  // وصف قصير للمنحة
  const description = cleanText(s.description);
  if (description) {
    sections.push(`🟠 وصف قصير للمنحة :\n✦ - ${description}`);
  }

  // المعلومات العامة للمنحة
  const infoLines = ['🏛 المعلومات العامة للمنحة :'];
  const provider = cleanText(s.provider || s.university);
  const country = cleanText(s.country);
  const degree = cleanText(s.degree);
  const language = cleanText(s.language);
  const nationalities = cleanText(s.nationalities || s.eligible_nationalities);
  const isOpen = getIsOpen(s);
  const openDate = cleanText(s.open_date);
  const deadline = cleanText(s.deadline);

  if (provider) {
    infoLines.push(`🔷️ الجهة المانحة :\n✦ - ${provider}`);
  }
  if (country) {
    infoLines.push(`🔷️ الدولة :\n✦ - ${country}`);
  }
  if (degree) {
    infoLines.push(`🔷️ المراحل الدراسية :\n✦ - ${degree}`);
  }
  if (language) {
    infoLines.push(`🔷️ لغة الدراسة :\n✦ - ${language}`);
  }
  if (nationalities) {
    infoLines.push(`🔷️ الجنسيات المؤهلة :\n✦ - ${nationalities}`);
  }
  infoLines.push(`🔷️ حالة التقديم :\n✦ - ${isOpen ? 'مفتوح' : 'مغلق'}`);
  if (openDate) {
    infoLines.push(`🔷️ موعد فتح التقديم :\n✦ - ${openDate}`);
  }
  infoLines.push(`🔷️ موعد إغلاق التقديم :\n✦ - ${deadline || 'غير محدد'}`);

  sections.push(infoLines.join('\n'));

  // المميزات
  const benefits = Array.isArray(s.benefits)
    ? s.benefits.map(cleanText).filter(Boolean)
    : [];
  if (benefits.length > 0) {
    sections.push(
      `🟠 المميزات :\n${benefits.map((item) => `✦ • ${item}`).join('\n')}`
    );
  }

  // المعايير والشروط
  const requirements = Array.isArray(s.requirements)
    ? s.requirements.map(cleanText).filter(Boolean)
    : [];
  if (requirements.length > 0) {
    sections.push(
      `🟠 المعايير والشروط :\n${requirements.map((item) => `✦ - ${item}`).join('\n')}`
    );
  }

  // التخصصات المتاحة
  const majors = Array.isArray(s.majors)
    ? s.majors.map(cleanText).filter(Boolean)
    : [];
  if (majors.length > 0) {
    sections.push(
      `🟠 التخصصات المتاحة :\n${majors.map((item) => `🔷️ ${item}`).join('\n')}`
    );
  }

  // المستندات والوثائق المطلوبة
  const requiredDocs = Array.isArray(s.documents?.required)
    ? s.documents.required.map(cleanText).filter(Boolean)
    : [];
  const optionalDocs = Array.isArray(s.documents?.optional)
    ? s.documents.optional.map(cleanText).filter(Boolean)
    : [];

  if (requiredDocs.length > 0 || optionalDocs.length > 0) {
    const docLines = ['🟠 المستندات والوثائق المطلوبة :'];
    if (requiredDocs.length > 0) {
      docLines.push('🔷️ المستندات الإجبارية');
      docLines.push(...requiredDocs.map((doc) => `✦ • ${doc}`));
    }
    if (optionalDocs.length > 0) {
      docLines.push('🔷️ المستندات الاختيارية');
      docLines.push(...optionalDocs.map((doc) => `✦ • ${doc}`));
    }
    sections.push(docLines.join('\n'));
  }

  // أقسام إضافية إن وجدت
  if (Array.isArray(s.extraSections) && s.extraSections.length > 0) {
    for (const sec of s.extraSections) {
      const secTitle = cleanText(sec?.title);
      if (!secTitle) continue;
      if (sec.type === 'list' && Array.isArray(sec.items) && sec.items.length > 0) {
        const items = sec.items.map(cleanText).filter(Boolean);
        if (items.length > 0) {
          sections.push(
            `🟠 ${secTitle} :\n${items.map((item) => `✦ - ${item}`).join('\n')}`
          );
        }
      } else {
        const content = cleanText(
          sec.content || (Array.isArray(sec.items) ? sec.items.join('\n') : '')
        );
        if (content) {
          sections.push(`🟠 ${secTitle} :\n✦ - ${content}`);
        }
      }
    }
  }

  // الملاحظات ورابط التقديم والوسوم
  const footerLines = [];
  const notes = cleanText(s.notes);
  if (notes) {
    footerLines.push(`📌 ملاحظات :\n${notes}`);
  }

  const applyLink = cleanText(s.link);
  if (applyLink) {
    footerLines.push(`🔗 رابط التقديم :\n${applyLink}`);
  }

  const resolvedPageUrl = cleanText(pageUrl);
  if (resolvedPageUrl) {
    footerLines.push(`🌐 تفاصيل المنحة على موقع مُلِم :\n${resolvedPageUrl}`);
  }

  footerLines.push('#فريق_ملم\n#ملم_للمنح_الدراسية');
  sections.push(footerLines.join('\n'));

  // روابط القنوات والجروبات
  const communityLines = [
    `📢 قناة مُلِم للمنح الدراسية :\n${OFFICIAL_CHANNEL_URL}`,
    `💬 جروب مُلِم للمنح الدراسية :\n${OFFICIAL_GROUP_URL}`,
  ];

  const seenUrls = new Set([
    normalizeUrlForCompare(OFFICIAL_CHANNEL_URL),
    normalizeUrlForCompare(OFFICIAL_GROUP_URL),
  ]);

  const groupLink = cleanText(s.groupLink);
  if (groupLink && !seenUrls.has(normalizeUrlForCompare(groupLink))) {
    seenUrls.add(normalizeUrlForCompare(groupLink));
    communityLines.push(`📣 قناة المنحة :\n${groupLink}`);
  }

  const discussionLink = cleanText(s.discussionLink);
  if (discussionLink && !seenUrls.has(normalizeUrlForCompare(discussionLink))) {
    seenUrls.add(normalizeUrlForCompare(discussionLink));
    communityLines.push(`👥 مجموعة مناقشة المنحة :\n${discussionLink}`);
  }

  sections.push(communityLines.join('\n'));

  return sections.join(`\n${SEPARATOR}\n`);
}

async function copyTextToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

/**
 * مشاركة المنحة عبر نافذة المشاركة الأصلية أو نسخ النص المنسّق تلقائياً.
 * @returns {Promise<{ ok: boolean, method?: 'share' | 'copy', cancelled?: boolean }>}
 */
export async function shareScholarshipItem(s) {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://molim.team';
  const pageUrl = `${origin}/scholarship/${s.id}`;
  const text = formatScholarshipShareText(s, pageUrl);
  const title = `${getCountryFlagEmoji(s.flag)} ${cleanText(s.name) || 'منحة دراسية'}`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return { ok: true, method: 'share' };
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return { ok: false, cancelled: true };
      }
      // في حال فشل navigator.share ننتقل تلقائياً للنسخ إلى الحافظة
    }
  }

  try {
    await copyTextToClipboard(text);
    return { ok: true, method: 'copy' };
  } catch {
    return { ok: false };
  }
}
