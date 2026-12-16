/**
 * حساب حالة المنحة تلقائياً بناءً على التواريخ.
 */
export function getIsOpen(s) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const hasOpenDate = s.open_date && s.open_date.trim() !== '';
  const hasDeadline = s.deadline && s.deadline.trim() !== '';

  if (hasOpenDate && hasDeadline) {
    const openDate = new Date(s.open_date);
    const closeDate = new Date(s.deadline);
    return today >= openDate && today <= closeDate;
  }

  if (hasDeadline) {
    const closeDate = new Date(s.deadline);
    return today <= closeDate;
  }

  if (hasOpenDate) {
    const openDate = new Date(s.open_date);
    return today >= openDate;
  }

  // لا تواريخ يرجع للقيمة اليدوية
  return s.open === true || s.open === 'true';
}

/**
 * حساب عدد الأيام المتبقية حتى آخر موعد للتقديم.
 */
export function getDaysLeft(deadline) {
  if (!deadline || typeof deadline !== 'string' || deadline.trim() === '') return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(deadline);
  if (isNaN(end.getTime())) return null;
  end.setHours(0, 0, 0, 0);
  return Math.ceil((end - today) / (1000 * 60 * 60 * 24));
}

/**
 * صيغة عربية سليمة لعدد الأيام المتبقية حتى آخر موعد.
 */
export function formatDaysLeft(days) {
  if (days === null || days === undefined) return '';
  if (days < 0) return 'انتهى التقديم';
  if (days === 0) return 'آخر يوم للتقديم!';
  if (days === 1) return 'غداً آخر يوم';
  if (days === 2) return 'باقي يومان';
  if (days >= 3 && days <= 10) return `باقي ${days} أيام`;
  return `باقي ${days} يوماً`;
}

/**
 * تطبيع النصوص العربية:
 * - إزالة التشكيل والتطويل
 * - توحيد أ/إ/آ إلى ا
 * - توحيد ة إلى ه
 * - توحيد ى إلى ي
 * - توحيد ؤ إلى و و ئ إلى ي
 */
export function normalizeArabic(str) {
  if (!str) return '';
  return String(str)
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .trim();
}

/**
 * مرادفات الدول بالعربي والإنجليزي لتسهيل البحث والفلترة.
 */
export const COUNTRY_ALIASES = {
  'الصين': ['china', 'chinese', 'prc', 'cn', 'csc'],
  'المانيا': ['germany', 'german', 'deutschland', 'de', 'daad'],
  'بريطانيا': ['uk', 'united kingdom', 'britain', 'england', 'british', 'المملكه المتحده', 'انجلترا', 'chevening'],
  'امريكا': ['usa', 'us', 'united states', 'america', 'american', 'الولايات المتحده', 'اميركا'],
  'تركيا': ['turkey', 'turkiye', 'turkish', 'turk'],
  'السعوديه': ['saudi', 'saudi arabia', 'ksa', 'المملكه العربيه السعوديه'],
  'المملكه العربيه السعوديه': ['saudi', 'saudi arabia', 'ksa', 'السعوديه'],
  'الامارات': ['uae', 'emirates', 'united arab emirates', 'dubai', 'abu dhabi'],
  'قطر': ['qatar', 'qatari', 'doha'],
  'الكويت': ['kuwait', 'kuwaiti'],
  'البحرين': ['bahrain', 'bahraini'],
  'اليابان': ['japan', 'japanese', 'mext'],
  'كوريا': ['korea', 'south korea', 'korean', 'gks', 'كوريا الجنوبيه'],
  'كوريا الجنوبيه': ['korea', 'south korea', 'korean', 'gks', 'كوريا'],
  'روسيا': ['russia', 'russian'],
  'ايطاليا': ['italy', 'italian'],
  'اندونيسيا': ['indonesia', 'indonesian'],
  'ماليزيا': ['malaysia', 'malaysian'],
  'فرنسا': ['france', 'french'],
  'كندا': ['canada', 'canadian'],
  'استراليا': ['australia', 'australian'],
  'اسبانيا': ['spain', 'spanish'],
  'هولندا': ['netherlands', 'holland', 'dutch'],
  'سويسرا': ['switzerland', 'swiss'],
  'النمسا': ['austria', 'austrian'],
  'هنغاريا - المجر': ['hungary', 'hungarian', 'المجر', 'هنغاريا', 'stipendium hungaricum'],
  'رومانيا': ['romania', 'romanian'],
  'بولندا': ['poland', 'polish'],
  'التشيك': ['czech', 'czechia'],
  'فنلندا': ['finland', 'finnish'],
  'بلجيكا': ['belgium', 'belgian'],
  'ايرلندا': ['ireland', 'irish'],
  'نيوزيلندا': ['new zealand', 'nz'],
  'سنغافوره': ['singapore'],
  'مصر': ['egypt', 'egyptian'],
  'العراق': ['iraq', 'iraqi'],
  'الهند': ['india', 'indian', 'iccr'],
  'باكستان': ['pakistan', 'pakistani'],
  'بروناي': ['brunei'],
  'كازاخستان': ['kazakhstan'],
  'تايلاند': ['thailand', 'thai'],
  'تايوان': ['taiwan'],
  'هونغ كونغ': ['hong kong'],
  'المكسيك': ['mexico'],
  'البرازيل': ['brazil'],
  'كولومبيا': ['colombia'],
  'البرتغال': ['portugal'],
  'سلوفاكيا': ['slovakia'],
  'اذربيجان': ['azerbaijan'],
  'اوزباكستان': ['uzbekistan'],
  'كرواتيا': ['croatia'],
  'مالطا': ['malta'],
  'البانيا': ['albania'],
  'سوريا': ['syria'],
  'اليمن': ['yemen'],
  'السودان': ['sudan'],
};

const GULF_COUNTRIES_NORM = new Set([
  'السعوديه',
  'المملكه العربيه السعوديه',
  'الامارات',
  'قطر',
  'الكويت',
  'البحرين',
  'عمان',
]);

/**
 * التحقق مما إذا كانت المنحة ممولة بالكامل.
 */
export function isFullyFunded(s) {
  const parts = [
    ...(Array.isArray(s.benefits) ? s.benefits : []),
    s.description || '',
    s.notes || '',
  ];
  const text = normalizeArabic(parts.join(' '));
  return (
    text.includes('تمويل كامل') ||
    text.includes('مموله بالكامل') ||
    text.includes('تمويل شامل') ||
    text.includes('رسوم دراسيه كامله') ||
    text.includes('مجانيه كامله') ||
    text.includes('fully funded') ||
    text.includes('full funding')
  );
}

/**
 * التحقق مما إذا كانت المنحة لا تشترط آيلتس أو شهادة لغة إنجليزية إلزامية.
 */
export function isNoIelts(s) {
  const parts = [
    ...(Array.isArray(s.requirements) ? s.requirements : []),
    s.notes || '',
    s.description || '',
    s.language || '',
    ...(Array.isArray(s.documents?.optional) ? s.documents.optional : []),
  ];
  const text = normalizeArabic(parts.join(' '));
  if (
    text.includes('بدون ايلتس') ||
    text.includes('بدون لغه') ||
    text.includes('لا تشترط شهاده لغه') ||
    text.includes('لا يشترط شهاده لغه') ||
    text.includes('لا تشترط ايلتس') ||
    text.includes('لا يشترط ايلتس') ||
    text.includes('no ielts') ||
    text.includes('without ielts')
  ) {
    return true;
  }

  // إذا كانت شهادة اللغة في الاختياري ولم تُذكر كإجبارية في المطلوب
  const optText = normalizeArabic((s.documents?.optional || []).join(' '));
  const reqText = normalizeArabic((s.documents?.required || []).join(' '));
  if (
    (optText.includes('شهاده لغه') || optText.includes('ايلتس')) &&
    !reqText.includes('شهاده لغه') &&
    !reqText.includes('ايلتس')
  ) {
    return true;
  }

  return false;
}

/**
 * مطابقة الدولة مع دعم التطبيع والمرادفات ووسم "الخليج".
 */
export function matchesCountryFilter(s, countryFilter) {
  if (!countryFilter || countryFilter === 'all') return true;
  const target = normalizeArabic(countryFilter);
  const countryNorm = normalizeArabic(s.country || '');

  if (target === 'الخليج' || target === 'دول الخليج') {
    return GULF_COUNTRIES_NORM.has(countryNorm);
  }

  if (countryNorm === target || countryNorm.includes(target) || target.includes(countryNorm)) {
    return true;
  }

  const aliases = COUNTRY_ALIASES[countryNorm] || [];
  return aliases.some((alias) => normalizeArabic(alias) === target);
}

/**
 * حساب "درجة التقديم" الفعلية من نص الدرجة العلمية.
 * المشكلة: حقل degree نص حر، ففيه "بكالوريوس" و"المرحلة الجامعية" و"فوق الجامعية" و"PhD" وغيرها.
 * الحل: نتحقق من وجود كلمات دلالية لكل مرحلة، مع تفادي حالة "ما بعد الدكتوراه" عشان ما تندرج
 * تحت الدكتوراه مباشرة. المنح اللي تشمل أكثر من مرحلة تظهر في كل مرحلة منها.
 */
const DEGREE_PATTERNS = {
  bachelor: ['بكالوريوس', 'البكلوريوس', 'المرحله الجامعيه', 'جامعيه', 'البكالوريا', 'undergraduate', 'bachelor'],
  master: ['ماجستير', 'الدراسات العليا', 'دراسات عليا', 'فوق الجامعيه', 'master'],
  phd: ['دكتوراه', 'دكتوره', 'الدكتوراه', 'phd', 'doctorate'],
};

// "ما بعد الدكتوراه" و"زمالة بحثية" ليست درجات أكاديمية، نستثنيها من المطابقة
// (نسخة مطبّعة، لأن normalizeArabic تحوّل الهمزات والتاء المربوطة)
const NON_DEGREE_TERMS = ['ما بعد الدكتوراه', 'زماله بحثيه', 'زماله ما بعد الدكتوراه', 'postdoc', 'postdoctoral']
  .map((t) => normalizeArabic(t))
  .filter(Boolean);

export function getDegreeGroups(s) {
  const raw = NON_DEGREE_TERMS.reduce(
    (acc, term) => (acc.includes(term) ? acc.split(term).join(' ') : acc),
    normalizeArabic(s.degree || '')
  );
  if (!raw.trim()) return [];
  return ['bachelor', 'master', 'phd'].filter((group) =>
    DEGREE_PATTERNS[group].some((word) => raw.includes(normalizeArabic(word)))
  );
}

/**
 * آخر موعد للتقديم بعدالة نصية ("يختلف حسب الدولة"، "1 مارس"...) ما ينفع نرتبه رقمياً.
 * في هذي الحالات نرجع نهاية السنة الحالية كتقدير تقريبي.
 */
export function getEffectiveDeadline(s) {
  const raw = typeof s.deadline === 'string' ? s.deadline.trim() : '';
  if (raw) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date(new Date().getFullYear(), 11, 31);
}

/**
 * مفتاح الترتيب للمنح المفتوحة: الأقرب موعداً أولاً. ترجع null لو المنحة مو مفتوحة.
 */
export function getClosingSortKey(s) {
  if (!getIsOpen(s)) return null;
  return getEffectiveDeadline(s).getTime();
}

// عدد الأيام الافتراضي لفلتر "تنتهي قريباً" (نفس الرقم المعروض للمستخدم)
export const CLOSING_SOON_DAYS = 45;

export function isClosingSoon(s, withinDays = CLOSING_SOON_DAYS) {
  if (!getIsOpen(s)) return false;
  const daysLeft = getDaysLeft(s.deadline);
  return daysLeft !== null && daysLeft >= 0 && daysLeft <= withinDays;
}

/**
 * ترتيب المنح حسب المرحلة:
 * 1) المحلية (السعودية ودول الخليج ومصر واليمن والسودان والعراق وسوريا)
 * 2) الدولية المفتوحة للتقديم، الأقرب موعداً أولاً
 * 3) المغلقة أخيراً
 */
const PRIORITY_LOCAL = new Set(
  ['السعوديه', 'المملكه العربيه السعوديه', 'الامارات', 'قطر', 'الكويت', 'البحرين', 'عمان', 'مصر', 'اليمن', 'السودان', 'العراق', 'سوريا']
);

const compareByName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ar');

/**
 * خريطة "الأحدث إضافةً".
 * لوحة التحكم تضيف كل منحة جديدة في نهاية public/scholarships.json (push)،
 * فموقع المنحة داخل المصفوفة هو دليلها الزمني. نبني الخريطة من المصفوفة الأصلية
 * قبل أي ترتيب/فلترة عشان تظل صحيحة، ونرجع -1 للمنحة غير المعروفة.
 */
export function buildRecencyRank(scholarships) {
  const rank = new Map();
  (scholarships || []).forEach((s, i) => rank.set(String(s.id), i));
  return rank;
}

// comparator: الأحدث إضافةً أولاً (والاسم كفاصل احتياطي)
export function compareByNewest(rank) {
  return (a, b) => {
    const ai = rank.get(String(a.id));
    const bi = rank.get(String(b.id));
    const diff = (bi === undefined ? -1 : bi) - (ai === undefined ? -1 : ai);
    if (diff !== 0) return diff;
    return compareByName(a, b);
  };
}

// "مفتوحة الأقرب موعداً أولاً، ثم المغلقّة"
export function sortOpenFirst(a, b) {
  const aOpen = getIsOpen(a);
  const bOpen = getIsOpen(b);
  if (aOpen !== bOpen) return aOpen ? -1 : 1;
  if (aOpen && bOpen) {
    const aKey = getClosingSortKey(a);
    const bKey = getClosingSortKey(b);
    if (aKey !== bKey) return aKey - bKey;
  }
  return compareByName(a, b);
}

// "الأقرب إغلاقاً" (الترتيب الموصى به): المحلية والدول العربية أولاً، ثم المفتوحة الأقرب موعداً، ثم المغلقّة
export function sortScholarships(a, b) {
  const aLocal = PRIORITY_LOCAL.has(normalizeArabic(a.country || ''));
  const bLocal = PRIORITY_LOCAL.has(normalizeArabic(b.country || ''));
  if (aLocal !== bLocal) return aLocal ? -1 : 1;
  return sortOpenFirst(a, b);
}

/**
 * البحث الشامل في المنحة:
 * الاسم (عربي/إنجليزي)، الدولة (عربي/إنجليزي)، الدرجة العلمية، نوع التمويل، التخصصات والوسوم.
 */
export function matchesScholarshipSearch(s, rawQuery) {
  const query = normalizeArabic(rawQuery);
  if (!query) return true;

  // دعم كلمات البحث الدلالية السريعة
  if (query === 'مموله بالكامل' || query === 'تمويل كامل' || query === 'مموله') {
    if (isFullyFunded(s)) return true;
  }
  if (query === 'بدون ايلتس' || query === 'بدون لغه') {
    if (isNoIelts(s)) return true;
  }

  const countryNorm = normalizeArabic(s.country || '');
  const countryAliases = COUNTRY_ALIASES[countryNorm] || [];

  const searchableCorpus = normalizeArabic(
    [
      s.name,
      s.name_en,
      s.country,
      ...countryAliases,
      s.degree,
      s.language,
      ...(Array.isArray(s.benefits) ? s.benefits : []),
      ...(Array.isArray(s.majors) ? s.majors : []),
      ...(Array.isArray(s.requirements) ? s.requirements : []),
      ...(Array.isArray(s.tags) ? s.tags : []),
      s.description,
      s.notes,
      isFullyFunded(s) ? 'مموله بالكامل تمويل كامل' : '',
      isNoIelts(s) ? 'بدون ايلتس بدون شهاده لغه' : '',
    ]
      .filter(Boolean)
      .join(' ')
  );

  const tokens = query.split(/\s+/).filter(Boolean);
  return tokens.every((token) => searchableCorpus.includes(token));
}
