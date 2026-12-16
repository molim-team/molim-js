// ثوابت وخيارات مشتركة بين صفحة المنح والصفحة الرئيسية
// الهدف: أي تعديل على قائمة الدول المميزة أو المراحل الدراسية يكون من مكان واحد.

// الدول المميزة اللي تظهر ككروت تصفح سريعة (نفس ترتيب الصفحة الرئيسية)
export const FEATURED_COUNTRIES = [
  { name: 'الصين', query: 'الصين', flag: 'https://flagcdn.com/w40/cn.png' },
  { name: 'ألمانيا', query: 'المانيا', flag: 'https://flagcdn.com/w40/de.png' },
  { name: 'بريطانيا', query: 'بريطانيا', flag: 'https://flagcdn.com/w40/gb.png' },
  { name: 'أمريكا', query: 'أمريكا', flag: 'https://flagcdn.com/w40/us.png' },
  { name: 'تركيا', query: 'تركيا', flag: 'https://flagcdn.com/w40/tr.png' },
  { name: 'دول الخليج', query: 'الخليج', flag: 'https://flagcdn.com/w40/sa.png' },
  { name: 'إيطاليا', query: 'إيطاليا', flag: 'https://flagcdn.com/w40/it.png' },
  { name: 'إندونيسيا', query: 'إندونيسيا', flag: 'https://flagcdn.com/w40/id.png' },
];

// مراحل التقديم — المفتاح (key) هو اللي يُحفظ في رابط الصفحة (?degree=master)
export const DEGREE_OPTIONS = [
  {
    key: 'bachelor',
    label: 'البكالوريوس',
    short: 'بكالوريوس',
    desc: 'منح لخريجي الثانوية والمرحلة الجامعية',
  },
  {
    key: 'master',
    label: 'الماجستير',
    short: 'ماجستير',
    desc: 'منح الدراسات العليا والتخصص',
  },
  {
    key: 'phd',
    label: 'الدكتوراه',
    short: 'دكتوراه',
    desc: 'منح الأبحاث والدراسات المتقدمة',
  },
];

export const DEGREE_KEYS = DEGREE_OPTIONS.map((d) => d.key);

// فلتر "تنوع وتمويل" المشترك
export const QUICK_FILTER_OPTIONS = [
  { key: 'full', label: 'ممولة بالكامل' },
  { key: 'closing-soon', label: 'تنتهي قريباً' },
  { key: 'no-ielts', label: 'بدون آيلتس' },
];

export const QUICK_FILTER_KEYS = QUICK_FILTER_OPTIONS.map((f) => f.key);

// خيارات الترتيب
export const SORT_OPTIONS = [
  { key: 'recommended', label: 'الأقرب إغلاقاً' },
  { key: 'newest', label: 'الأحدث إضافةً' },
  { key: 'name', label: 'أبجدياً' },
];

export const SORT_KEYS = SORT_OPTIONS.map((s) => s.key);

// مفاتيح قديمة وردت في روابط مشاركة سابقة
export const SORT_ALIASES = { latest: 'newest' };

// يبني رابط صفحة المنح مع فلتر واحد فقط (يُستخدم في الصفحة الرئيسية وغيرها)
export function scholarshipsHref({ q, country, degree, filter, status, sort, tab } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (country && country !== 'all') params.set('country', country);
  if (degree && degree !== 'all') params.set('degree', degree);
  if (filter && filter !== 'all') params.set('filter', filter);
  if (status && status !== 'all') params.set('status', status);
  if (sort && sort !== 'recommended') params.set('sort', sort);
  if (tab && tab !== 'all') params.set('tab', tab);
  const qs = params.toString();
  return qs ? `/scholarships?${qs}` : '/scholarships';
}
