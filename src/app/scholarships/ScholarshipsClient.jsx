'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams, usePathname } from 'next/navigation';
import { useFavorites } from '@/lib/context/FavoritesContext.js';
import {
  Heart,
  LayoutGrid,
  RotateCcw,
  Search,
  X,
  SlidersHorizontal,
  Clock,
  Award,
  Languages,
  Sparkles,
  ArrowLeft,
  Globe,
  GraduationCap,
  Flame,
  Inbox,
  TrendingUp,
} from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';
import ScholarshipCard from '@/components/scholarships/ScholarshipCard';
import {
  FEATURED_COUNTRIES,
  DEGREE_OPTIONS,
  DEGREE_KEYS,
  QUICK_FILTER_OPTIONS,
  QUICK_FILTER_KEYS,
  SORT_OPTIONS,
  SORT_KEYS,
  SORT_ALIASES,
} from '@/components/scholarships/constants';
import {
  CLOSING_SOON_DAYS,
  getIsOpen,
  getDegreeGroups,
  isClosingSoon,
  isFullyFunded,
  isNoIelts,
  normalizeArabic,
  matchesScholarshipSearch,
  matchesCountryFilter,
  sortScholarships,
  buildRecencyRank,
  compareByNewest,
} from '@/lib/scholarshipUtils';

const compareByName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ar');

// ===== منطق البحث عن تخصص =====

const ALL_MAJORS_KEYWORD = 'جميع التخصصات';
// كلمات دلالية تشير لوجود استثناء داخل نص التخصص (مثال: "جميع التخصصات باستثناء الطبية")
const EXCLUSION_KEYWORDS = ['باستثناء', 'ما عدا', 'عدا', 'إلا'];

// يشيل "أل" التعريف من بداية الكلمة (لو الكلمة أطول من حرفين بعد الحذف، تفاديًا لحذف خاطئ)
const stripAlPrefix = (word) => (word.startsWith('ال') && word.length > 3 ? word.slice(2) : word);

// يقسّم النص لكلمات بعد التطبيع وحذف "أل" من كل كلمة
const toNormalizedWords = (str) =>
  normalizeArabic(str)
    .split(/[^a-z0-9\u0600-\u06FF]+/)
    .filter(Boolean)
    .map(stripAlPrefix);

// ===== تجذيع خفيف (light stemming) =====
// نشيل اللواحق الشائعة من نهاية الكلمة (ية، ات، ين، ون، ها، ه، ي) عشان نوصل لجذر أدق،
// مثل: "الطبية" ← "طب" بينما "الطبيعية" ← "طبيع" (مختلفة)
const STEM_SUFFIXES = ['يه', 'ات', 'ين', 'ون', 'ها', 'ه', 'ي'];
const stemWord = (word) => {
  for (const suf of STEM_SUFFIXES) {
    if (word.length - suf.length >= 2 && word.endsWith(suf)) {
      return word.slice(0, -suf.length);
    }
  }
  return word;
};

// يقرر هل كلمتان (من التخصص ومن البحث) تُعتبران متطابقتين
const wordsMatch = (majorWord, termWord) => {
  const majorStem = stemWord(majorWord);
  const termStem = stemWord(termWord);
  if (termStem.length >= 4) {
    return majorStem.startsWith(termStem) || termStem.startsWith(majorStem);
  }
  return majorStem === termStem;
};

// قائمة تخصصات مشهورة، تُستخدم فقط لعرض الاقتراحات (autocomplete).
// ملاحظة: لا تؤثر على منطق المطابقة — المستخدم يقدر يكتب أي تخصص يدويًا.
const COMMON_MAJORS = [
  'الطب',
  'طب الأسنان',
  'الصيدلة',
  'التمريض',
  'العلوم الطبية والصحية',
  'هندسة مدنية',
  'هندسة كهربائية',
  'هندسة ميكانيكية',
  'هندسة صناعية',
  'هندسة حاسوب',
  'علوم حاسب',
  'تقنية المعلومات',
  'هندسة البرمجيات',
  'ذكاء اصطناعي',
  'أمن سيبراني',
  'إدارة أعمال',
  'المحاسبة',
  'التمويل',
  'التسويق',
  'القانون',
  'الاقتصاد',
  'العلوم السياسية',
  'العلاقات الدولية',
  'الزراعة',
  'إدارة السياحة والفنادق',
  'العمارة',
  'التصميم',
  'الإعلام',
  'الدراسات الإسلامية',
  'الشريعة',
  'اللغة الإنجليزية',
  'الترجمة',
  'علم النفس',
  'العلوم الاجتماعية',
  'العلوم التربوية',
];

// يبني قائمة موحّدة بكل التخصصات "المحددة فعليًا" الموجودة عبر كل المنح
const buildKnownMajors = (scholarships) => {
  const set = new Set();
  scholarships.forEach((s) => {
    if (Array.isArray(s.majors)) {
      s.majors.forEach((m) => {
        const text = String(m).trim();
        if (text && !text.toLowerCase().includes(ALL_MAJORS_KEYWORD)) {
          set.add(text);
        }
      });
    }
  });
  return Array.from(set);
};

// يتحقق هل الكلمة المكتوبة موجودة داخل الجزء "المستثنى" من نص التخصص
const isExcludedFromAllMajors = (majorText, termWords) => {
  const normalizedMajorText = normalizeArabic(majorText);
  for (const kw of EXCLUSION_KEYWORDS) {
    const kwNormalized = normalizeArabic(kw);
    const idx = normalizedMajorText.indexOf(kwNormalized);
    if (idx !== -1) {
      const excludedWords = toNormalizedWords(normalizedMajorText.slice(idx));
      if (termWords.every((tw) => excludedWords.some((ew) => wordsMatch(ew, tw)))) {
        return true;
      }
    }
  }
  return false;
};

// دالة مساعدة رئيسية: تتحقق هل تخصصات المنحة (s.majors) تطابق نص البحث
const matchesMajorSearch = (s, majorSearchTerm, knownMajorsWordSets) => {
  const termWords = toNormalizedWords(majorSearchTerm);
  if (termWords.length === 0) return true;

  if (!Array.isArray(s.majors) || s.majors.length === 0) return false;

  return s.majors.some((m) => {
    const majorText = String(m);
    const majorWords = toNormalizedWords(majorText);
    const isAllMajors = normalizeArabic(majorText).includes(normalizeArabic(ALL_MAJORS_KEYWORD));

    if (isAllMajors) {
      if (isExcludedFromAllMajors(majorText, termWords)) return false;
      return knownMajorsWordSets.some((kmWords) =>
        termWords.every((tw) => kmWords.some((kw) => wordsMatch(kw, tw)))
      );
    }

    return termWords.every((tw) => majorWords.some((mw) => wordsMatch(mw, tw)));
  });
};

// ===== أدوات الفلترة =====

const DEGREE_LABELS = Object.fromEntries(DEGREE_OPTIONS.map((d) => [d.key, d.label]));
const QUICK_LABELS = Object.fromEntries(QUICK_FILTER_OPTIONS.map((f) => [f.key, f.label]));
const SORT_LABELS = Object.fromEntries(SORT_OPTIONS.map((o) => [o.key, o.label]));

// الشريط العلوي السريع: تعيين قيمة الرابط لقيمة الحالة داخل الصفحة
const QUICK_FILTER_ICONS = {
  'closing-soon': Clock,
  full: Award,
  'no-ielts': Languages,
  latest: Sparkles,
};

function matchesQuickFilter(s, key) {
  if (!key || key === 'all') return true;
  if (key === 'closing-soon') return isClosingSoon(s);
  if (key === 'full') return isFullyFunded(s);
  if (key === 'no-ielts') return isNoIelts(s);
  // "أحدث المنح المفتوحة" = المفتوح تقديمها الآن فقط (الترتيب بالأحدث إضافةً يأتي لاحقاً)
  if (key === 'latest') return getIsOpen(s);
  return true;
}

// درجة من درجة بالنص الحر إلى مفتاح معروف
function normalizeDegreeParam(raw) {
  if (!raw || raw === 'all') return 'all';
  if (DEGREE_KEYS.includes(raw)) return raw;
  const groups = getDegreeGroups({ degree: raw });
  return groups[0] || 'all';
}

const pickParam = (value, allowed, fallback = 'all') =>
  value && allowed.includes(value) ? value : fallback;

const normalizeSortParam = (raw) => pickParam(SORT_ALIASES[raw] || raw, SORT_KEYS, 'recommended');

const SCHOLARSHIP_TABS = [
  { key: 'all', label: 'جميع المنح', icon: LayoutGrid },
  { key: 'closing-soon', label: 'تنتهي قريباً', icon: Clock },
  { key: 'latest', label: 'أحدث المنح المفتوحة', icon: Sparkles },
  { key: 'favorites', label: 'المفضلة', icon: Heart },
];

function readParams(searchParams) {
  const tab = pickParam(searchParams.get('tab'), SCHOLARSHIP_TABS.map((t) => t.key), 'all');
  const sort = normalizeSortParam(searchParams.get('sort'));
  return {
    q: searchParams.get('q') || '',
    country: searchParams.get('country') || 'all',
    status: pickParam(searchParams.get('status'), ['open', 'closed']),
    degree: normalizeDegreeParam(searchParams.get('degree')),
    filter: pickParam(searchParams.get('filter'), QUICK_FILTER_KEYS),
    // تاب "أحدث المنح المفتوحة" يجرّ وراه ترتيب الأحدث إضافةً، حتى لو الرابط ما ذكر sort
    sort: tab === 'latest' && !searchParams.get('sort') ? 'newest' : sort,
    tab,
  };
}

export default function ScholarshipsClient({ scholarships }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const initial = readParams(searchParams);

  const [search, setSearch] = useState(initial.q);
  const [countryFilter, setCountryFilter] = useState(initial.country);
  const [statusFilter, setStatusFilter] = useState(initial.status);
  const [degreeFilter, setDegreeFilter] = useState(initial.degree);
  const [quickFilter, setQuickFilter] = useState(initial.filter);
  const [sortBy, setSortBy] = useState(initial.sort);
  const [activeTab, setActiveTab] = useState(initial.tab);
  const [majorSearch, setMajorSearch] = useState('');
  const [showMajorSuggestions, setShowMajorSuggestions] = useState(false);

  const { favorites, toggleFav: favToggle, user } = useFavorites();

  // مزامنة الحالة عند تغير معاملات الرابط من الخارج (بحث من الرئيسية، الباك/فوروارد)
  const searchParamsKey = searchParams.toString();
  const [prevParamsKey, setPrevParamsKey] = useState(searchParamsKey);
  if (searchParamsKey !== prevParamsKey) {
    const next = readParams(searchParams);
    setPrevParamsKey(searchParamsKey);
    setSearch(next.q);
    setCountryFilter(next.country);
    setStatusFilter(next.status);
    setDegreeFilter(next.degree);
    setQuickFilter(next.filter);
    setSortBy(next.sort);
    setActiveTab(next.tab);
  }

  // ===== إحصائيات محسوبة مرة واحدة =====
  const stats = useMemo(() => {
    const openCount = scholarships.filter((s) => getIsOpen(s)).length;
    const closingSoonCount = scholarships.filter((s) => isClosingSoon(s)).length;
    const countries = Array.from(
      new Set(scholarships.map((s) => (s.country || '').trim()).filter(Boolean))
    );
    return { total: scholarships.length, open: openCount, closingSoon: closingSoonCount, countries: countries.length };
  }, [scholarships]);

  // قائمة الدول الفريدة للفلترة (مرتبة حسب العدد الأكبر أولاً)
  const countriesList = useMemo(() => {
    const counts = new Map();
    const flags = new Map();
    scholarships.forEach((s) => {
      const c = (s.country || '').trim();
      if (c) {
        counts.set(c, (counts.get(c) || 0) + 1);
        if (!flags.has(c) && s.flag) flags.set(c, s.flag.trim());
      }
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ar'))
      .map(([name, count]) => ({ name, count, flag: flags.get(name) || '' }));
  }, [scholarships]);

  const countrySelectOptions = useMemo(
    () => [
      { value: 'all', label: 'جميع الدول' },
      { value: 'الخليج', label: 'دول الخليج' },
      ...countriesList.map((c) => {
        const isUrl = c.flag.startsWith('http') || c.flag.startsWith('/');
        return {
          value: c.name,
          label: `${c.name} (${c.count})`,
          keywords: c.name,
          ...(isUrl ? { flagUrl: c.flag } : {}),
        };
      }),
    ],
    [countriesList]
  );

  const statusSelectOptions = useMemo(
    () => [
      { value: 'all', label: 'كل الحالات' },
      { value: 'open', label: 'التقديم مفتوح' },
      { value: 'closed', label: 'التقديم مغلق' },
    ],
    []
  );

  const degreeSelectOptions = useMemo(
    () => [
      { value: 'all', label: 'جميع المراحل' },
      ...DEGREE_OPTIONS.map((d) => ({ value: d.key, label: d.label })),
    ],
    []
  );

  const quickSelectOptions = useMemo(
    () => [
      { value: 'all', label: 'كل المزايا' },
      ...QUICK_FILTER_OPTIONS.map((f) => ({ value: f.key, label: f.label })),
    ],
    []
  );

  const sortSelectOptions = useMemo(
    () => SORT_OPTIONS.map((o) => ({ value: o.key, label: o.label })),
    []
  );

  const featuredCountryCounts = useMemo(
    () =>
      Object.fromEntries(
        FEATURED_COUNTRIES.map((c) => [
          c.query,
          scholarships.filter((s) => matchesCountryFilter(s, c.query)).length,
        ])
      ),
    [scholarships]
  );

  const featuredCountryOpenCounts = useMemo(
    () =>
      Object.fromEntries(
        FEATURED_COUNTRIES.map((c) => [
          c.query,
          scholarships.filter((s) => getIsOpen(s) && matchesCountryFilter(s, c.query)).length,
        ])
      ),
    [scholarships]
  );

  const degreeCounts = useMemo(() => {
    const counts = { all: scholarships.length, bachelor: 0, master: 0, phd: 0 };
    scholarships.forEach((s) => {
      getDegreeGroups(s).forEach((group) => {
        counts[group] += 1;
      });
    });
    return counts;
  }, [scholarships]);

  // قاموس التخصصات الحقيقية المستخرج من كل المنح (يُحسب مرة وحدة فقط)
  const knownMajorsWordSets = useMemo(
    () => buildKnownMajors(scholarships).map((m) => toNormalizedWords(m)),
    [scholarships]
  );

  // ترتيب الإضافة في المصدر (المصفوفة الأصلية) لأساس فلتر "الأحدث إضافةً"
  const recencyRank = useMemo(() => buildRecencyRank(scholarships), [scholarships]);

  const filteredMajorSuggestions = useMemo(() => {
    const term = normalizeArabic(majorSearch);
    const list = term
      ? COMMON_MAJORS.filter((m) => normalizeArabic(m).includes(term))
      : COMMON_MAJORS;
    return list.slice(0, 8);
  }, [majorSearch]);

  // الضغط على فلاتر الهيرو/التابات ينزل بالقارئ مباشرة لنتائج المنح (وإلا يظن المستخدم أن الضغط ما سوا شيء)
  const scrollToResults = () => {
    if (typeof window === 'undefined') return;
    window.requestAnimationFrame(() => {
      document.getElementById('sch-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  // تفعيل تاب: كل تاب ذكي يجيب معه الترتيب المناسب له، والقائمة تبقى صادقة مع اللي مطبَّق
  const applyTab = (key) => {
    setActiveTab(key);
    if (key === 'latest') setSortBy('newest');
    else if (key === 'closing-soon') setSortBy('recommended');
    if (key !== 'all') scrollToResults();
  };

  // تحديث URL بدون إعادة تحميل — عشان الرابط يبقى قابل للمشاركة والرجوع
  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('q', search.trim());
    if (countryFilter !== 'all') params.set('country', countryFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (degreeFilter !== 'all') params.set('degree', degreeFilter);
    if (quickFilter !== 'all') params.set('filter', quickFilter);
    if (sortBy !== 'recommended') params.set('sort', sortBy);
    if (activeTab !== 'all') params.set('tab', activeTab);

    const qs = params.toString();
    const targetUrl = qs ? `${pathname}?${qs}` : pathname;
    if (typeof window !== 'undefined' && window.location.pathname + window.location.search !== targetUrl) {
      window.history.replaceState(null, '', targetUrl);
    }
  }, [search, countryFilter, statusFilter, degreeFilter, quickFilter, sortBy, activeTab, pathname]);

  const baseFiltered = useMemo(() => {
    return scholarships.filter((s) => {
      const matchSearch = matchesScholarshipSearch(s, search);
      const matchCountry = matchesCountryFilter(s, countryFilter);
      const isOpen = getIsOpen(s);
      const matchStatus = statusFilter === 'all' || (statusFilter === 'open' ? isOpen : !isOpen);
      const matchDegree =
        degreeFilter === 'all' || getDegreeGroups(s).includes(degreeFilter);
      const matchMajor = matchesMajorSearch(s, majorSearch, knownMajorsWordSets);
      return matchSearch && matchCountry && matchStatus && matchDegree && matchMajor;
    });
  }, [scholarships, search, countryFilter, statusFilter, degreeFilter, majorSearch, knownMajorsWordSets]);

  // الفلتر السريع الفعلي: التاب النشط يتجاوز قائمة "المزايا"، والمفضلة ما فلترت على حسب المزايا
  const activeQuickKey =
    activeTab === 'favorites' ? 'all' : activeTab !== 'all' ? activeTab : quickFilter;

  // النتائج النهائية: الفلتر السريع (أو التاب النشط) + الترتيب
  const filteredScholarships = useMemo(() => {
    const list = baseFiltered.filter((s) => matchesQuickFilter(s, activeQuickKey));

    const sorted = [...list];
    if (sortBy === 'name') {
      sorted.sort(compareByName);
    } else if (sortBy === 'newest') {
      sorted.sort(compareByNewest(recencyRank));
    } else {
      sorted.sort(sortScholarships);
    }
    return sorted;
  }, [baseFiltered, activeQuickKey, sortBy, recencyRank]);

  // سطر يشرح للقارئ وش طبّق التاب الحالي بالضبط
  const resultsNote = (() => {
    if (activeTab === 'closing-soon') return `تُغلق خلال ${CLOSING_SOON_DAYS} يوماً`;
    if (activeTab === 'latest') return 'مفتوحة الآن';
    if (activeQuickKey !== 'all' && QUICK_LABELS[activeQuickKey]) return QUICK_LABELS[activeQuickKey];
    return '';
  })();

  const hasActiveFilters =
    search.trim() !== '' ||
    countryFilter !== 'all' ||
    statusFilter !== 'all' ||
    degreeFilter !== 'all' ||
    quickFilter !== 'all' ||
    majorSearch.trim() !== '' ||
    sortBy !== 'recommended';

  const resetAllFilters = () => {
    setSearch('');
    setCountryFilter('all');
    setStatusFilter('all');
    setDegreeFilter('all');
    setQuickFilter('all');
    setMajorSearch('');
    setSortBy('recommended');
  };

  // تبديل فلتر "تصفح حسب الوجهة" — الضغط على نفس الدولة يشيل الفلتر
  const toggleCountry = (country) =>
    setCountryFilter((prev) => (prev === country ? 'all' : country));
  const toggleDegree = (degree) =>
    setDegreeFilter((prev) => (prev === degree ? 'all' : degree));

  const favoriteScholarships = useMemo(
    () => scholarships.filter((s) => favorites.includes(String(s.id))),
    [scholarships, favorites]
  );

  // ===== عنوان النتائج =====
  const resultsTitle = (() => {
    let title = 'جميع المنح الدراسية';
    if (countryFilter !== 'all') title = countryFilter === 'الخليج' ? 'منح دول الخليج' : `المنح في ${countryFilter}`;
    if (degreeFilter !== 'all') {
      const degreeText = `منح ${DEGREE_LABELS[degreeFilter] || ''}`;
      title = countryFilter !== 'all' ? `${degreeText} في ${countryFilter === 'الخليج' ? 'دول الخليج' : countryFilter}` : degreeText;
    }
    if (search.trim()) title = `نتائج البحث عن «${search.trim()}»`;
    return title;
  })();

  const activeChips = [];
  if (search.trim()) activeChips.push({ key: 'q', label: `«${search.trim()}»`, onRemove: () => setSearch('') });
  if (majorSearch.trim()) activeChips.push({ key: 'major', label: `تخصص: ${majorSearch.trim()}`, onRemove: () => setMajorSearch('') });
  if (countryFilter !== 'all') activeChips.push({ key: 'country', label: countryFilter, onRemove: () => setCountryFilter('all') });
  if (degreeFilter !== 'all') activeChips.push({ key: 'degree', label: DEGREE_LABELS[degreeFilter], onRemove: () => setDegreeFilter('all') });
  if (quickFilter !== 'all') activeChips.push({ key: 'filter', label: QUICK_LABELS[quickFilter], onRemove: () => setQuickFilter('all') });
  if (statusFilter !== 'all') {
    activeChips.push({
      key: 'status',
      label: statusFilter === 'open' ? 'التقديم مفتوح' : 'التقديم مغلق',
      onRemove: () => setStatusFilter('all'),
    });
  }

  return (
    <div className="sch-page">
      {/* ===== الهيرو + البحث ===== */}
      <section className="sch-hero" aria-labelledby="sch-page-title">
        <div className="sch-hero__glow sch-hero__glow--start" aria-hidden="true" />
        <div className="sch-hero__glow sch-hero__glow--end" aria-hidden="true" />

        <div className="sch-hero__inner">
          <span className="sch-hero__eyebrow">
            <span className="sch-hero__dot" aria-hidden="true" />
            <span>
              {stats.open} منحة مفتوحة الآن من أصل {stats.total} في {stats.countries} دولة
            </span>
          </span>

          <h1 id="sch-page-title" className="sch-hero__title">
            المنح الدراسية <span className="sch-hero__title-accent">في مكان واحد</span>
          </h1>
          <p className="sch-hero__subtitle">
            ابحث وصفِّ المنح حسب الوجهة، الدرجة العلمية، التمويل وآخر موعد للتقديم — كل المنح
            موثّقة ومختصرة بلغة عربية واضحة.
          </p>

          <form
            className="sch-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById('sch-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            <Search size={19} className="sch-search__icon" aria-hidden="true" />
            <input
              type="text"
              className="sch-search__input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث باسم المنحة، الدولة، التخصص أو نوع التمويل..."
              aria-label="كلمة البحث في المنح"
            />
            {search && (
              <button
                type="button"
                className="sch-search__clear"
                onClick={() => setSearch('')}
                aria-label="مسح البحث"
              >
                <X size={16} />
              </button>
            )}
            <button type="submit" className="sch-search__btn">
              <span>ابحث</span>
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
          </form>

          <div className="sch-quick" aria-label="بحث سريع">
            <span className="sch-quick__label">بحث سريع:</span>
            <button
              type="button"
              className={`sch-quick__chip ${activeTab === 'closing-soon' ? 'is-active' : ''}`}
              onClick={() => applyTab(activeTab === 'closing-soon' ? 'all' : 'closing-soon')}
            >
              <Clock size={14} />
              <span>تنتهي قريباً</span>
              <span className="sch-quick__count" dir="ltr">{stats.closingSoon}</span>
            </button>
            {QUICK_FILTER_OPTIONS.filter((f) => f.key !== 'closing-soon').map((f) => {
              const Icon = QUICK_FILTER_ICONS[f.key] || Sparkles;
              const active = quickFilter === f.key && activeTab === 'all';
              return (
                <button
                  key={f.key}
                  type="button"
                  className={`sch-quick__chip ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveTab('all');
                    setQuickFilter(active ? 'all' : f.key);
                    if (!active) scrollToResults();
                  }}
                >
                  <Icon size={14} />
                  <span>{f.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              className={`sch-quick__chip ${activeTab === 'latest' ? 'is-active' : ''}`}
              onClick={() => applyTab(activeTab === 'latest' ? 'all' : 'latest')}
            >
              <Sparkles size={14} />
              <span>أحدث المنح المفتوحة</span>
              <span className="sch-quick__count" dir="ltr">{stats.open}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="sch-container">
        {/* ===== تصفح حسب الوجهة ===== */}
        <section className="sch-browse" aria-labelledby="sch-browse-country-title">
          <header className="sch-section-head">
            <span className="sch-section-head__icon sch-section-head__icon--blue">
              <Globe size={18} aria-hidden="true" />
            </span>
            <div className="sch-section-head__text">
              <h2 id="sch-browse-country-title" className="sch-section-head__title">تصفّح حسب الوجهة</h2>
              <p className="sch-section-head__desc">اختر الدولة اللي تحلم تدرس فيها</p>
            </div>
          </header>

          <div className="sch-country-grid">
            {FEATURED_COUNTRIES.map((c) => {
              const active = countryFilter === c.query;
              const count = featuredCountryCounts[c.query] || 0;
              const openCount = featuredCountryOpenCounts[c.query] || 0;
              return (
                <button
                  key={c.query}
                  type="button"
                  className={`sch-country-card ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => toggleCountry(c.query)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.flag} alt="" className="sch-country-card__flag" loading="lazy" aria-hidden="true" />
                  <span className="sch-country-card__body">
                    <span className="sch-country-card__name">{c.name}</span>
                    <span className="sch-country-card__count">
                      {openCount > 0 && <span className="sch-country-card__open">{openCount} مفتوحة</span>}
                      <span>{count} منحة</span>
                    </span>
                  </span>
                  <ArrowLeft size={15} className="sch-country-card__arrow" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>

        {/* ===== تصفح حسب الدرجة العلمية ===== */}
        <section className="sch-browse" aria-labelledby="sch-browse-degree-title">
          <header className="sch-section-head">
            <span className="sch-section-head__icon">
              <GraduationCap size={18} aria-hidden="true" />
            </span>
            <div className="sch-section-head__text">
              <h2 id="sch-browse-degree-title" className="sch-section-head__title">تصفّح حسب الدرجة العلمية</h2>
              <p className="sch-section-head__desc">منح تناسب مستواك الأكاديمي</p>
            </div>
          </header>

          <div className="sch-degree-grid">
            {DEGREE_OPTIONS.map((d) => {
              const active = degreeFilter === d.key;
              return (
                <button
                  key={d.key}
                  type="button"
                  className={`sch-degree-card ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => toggleDegree(d.key)}
                >
                  <span className="sch-degree-card__body">
                    <span className="sch-degree-card__name">منح {d.label}</span>
                    <span className="sch-degree-card__desc">{d.desc}</span>
                  </span>
                  <span className="sch-degree-card__count" dir="ltr">{degreeCounts[d.key]}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ===== التابات ===== */}
        <div id="sch-results" className="sch-tabs" role="tablist" aria-label="أقسام المنح">
          {SCHOLARSHIP_TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.key;
            const count =
              tab.key === 'closing-soon'
                ? stats.closingSoon
                : tab.key === 'latest'
                  ? stats.open
                  : tab.key === 'favorites'
                    ? favorites.length
                    : 0;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`sch-tab ${selected ? 'is-active' : ''}`}
                onClick={() => applyTab(tab.key)}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{tab.label}</span>
                {count > 0 && (
                  <span className="sch-tab__badge" dir="ltr">{count}</span>
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'favorites' ? (
          <section className="sch-results" aria-label="المنح المفضلة">
            {favoriteScholarships.length === 0 ? (
              <div className="sch-empty">
                <span className="sch-empty__icon"><Heart size={26} /></span>
                <h3 className="sch-empty__title">ما فيه منح في المفضلة بعد</h3>
                <p className="sch-empty__desc">
                  اضغط على القلب في أي منحة لحفظها هنا والرجوع لها بسهولة.
                </p>
                <button type="button" className="sch-empty__btn" onClick={() => setActiveTab('all')}>
                  <span>استكشف المنح</span>
                  <ArrowLeft size={15} />
                </button>
              </div>
            ) : (
              <div className="sch-grid">
                {favoriteScholarships.map((s) => (
                  <ScholarshipCard key={s.id} s={s} user={user} favToggle={favToggle} favorites={favorites} />
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* ===== شريط الفلاتر ===== */}
            <section className="sch-filters" aria-label="فلاتر المنح">
              <div className="sch-filters__top">
                <div className="sch-filters__heading">
                  <SlidersHorizontal size={18} aria-hidden="true" />
                  <h2 className="sch-filters__title">{resultsTitle}</h2>
                </div>
                {hasActiveFilters && (
                  <button type="button" className="sch-filters__reset" onClick={resetAllFilters}>
                    <RotateCcw size={14} />
                    <span>مسح الفلاتر</span>
                  </button>
                )}
              </div>

              <div className="sch-filters__row">
                <div className="sch-field">
                  <span className="sch-field__label">الدولة</span>
                  <CustomSelect
                    value={countryFilter}
                    onChange={setCountryFilter}
                    options={countrySelectOptions}
                    searchable
                    searchPlaceholder="ابحث عن الدولة..."
                    ariaLabel="تصفية حسب الدولة"
                    triggerClassName="sch-field__control"
                  />
                </div>

                <div className="sch-field sch-field--search">
                  <label className="sch-field__label" htmlFor="sch-major-input">التخصص</label>
                  <div className="sch-field__wrap">
                    <input
                      id="sch-major-input"
                      type="text"
                      className="sch-field__control"
                      placeholder="ابحث عن تخصص..."
                      value={majorSearch}
                      autoComplete="off"
                      onChange={(e) => setMajorSearch(e.target.value)}
                      onFocus={() => setShowMajorSuggestions(true)}
                      onBlur={() => setShowMajorSuggestions(false)}
                      role="combobox"
                      aria-expanded={showMajorSuggestions && filteredMajorSuggestions.length > 0}
                      aria-controls="sch-major-list"
                    />
                    {showMajorSuggestions && filteredMajorSuggestions.length > 0 && (
                      <ul id="sch-major-list" className="sch-field__suggestions" role="listbox">
                        {filteredMajorSuggestions.map((m) => (
                          <li key={m} role="option" aria-selected={majorSearch === m}>
                            <button
                              type="button"
                              // onMouseDown بدل onClick عشان نمنع الـ blur من إخفاء القائمة قبل تسجيل الاختيار
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setMajorSearch(m);
                                setShowMajorSuggestions(false);
                              }}
                            >
                              {m}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="sch-field">
                  <span className="sch-field__label">حالة التقديم</span>
                  <CustomSelect
                    value={statusFilter}
                    onChange={setStatusFilter}
                    options={statusSelectOptions}
                    searchable={false}
                    ariaLabel="تصفية حسب حالة التقديم"
                    triggerClassName="sch-field__control"
                  />
                </div>

                <div className="sch-field">
                  <span className="sch-field__label">المرحلة</span>
                  <CustomSelect
                    value={degreeFilter}
                    onChange={setDegreeFilter}
                    options={degreeSelectOptions}
                    searchable={false}
                    ariaLabel="تصفية حسب المرحلة الدراسية"
                    triggerClassName="sch-field__control"
                  />
                </div>

                <div className="sch-field">
                  <span className="sch-field__label">المزايا</span>
                  <CustomSelect
                    value={quickFilter}
                    onChange={setQuickFilter}
                    options={quickSelectOptions}
                    searchable={false}
                    ariaLabel="تصفية حسب المزايا"
                    triggerClassName="sch-field__control"
                  />
                </div>

                <div className="sch-field">
                  <span className="sch-field__label">الترتيب</span>
                  <CustomSelect
                    value={sortBy}
                    onChange={setSortBy}
                    options={sortSelectOptions}
                    searchable={false}
                    ariaLabel="ترتيب المنح"
                    triggerClassName="sch-field__control"
                  />
                </div>
              </div>

              {activeChips.length > 0 && (
                <div className="sch-filters__chips" aria-label="الفلاتر المفعّلة">
                  {activeChips.map((chip) => (
                    <button key={chip.key} type="button" className="sch-active-chip" onClick={chip.onRemove}>
                      <span>{chip.label}</span>
                      <X size={13} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* ===== عداد النتائج ===== */}
            <div className="sch-results-bar">
              <span className="sch-results-bar__count">
                <strong dir="ltr">{filteredScholarships.length}</strong> منحة
                {resultsNote && ` · ${resultsNote}`}
              </span>
              <span className="sch-results-bar__sort">
                {activeTab !== 'all' && (
                  <button
                    type="button"
                    className="sch-results-bar__tab-clear"
                    onClick={() => setActiveTab('all')}
                  >
                    <X size={13} />
                    <span>عرض كل المنح</span>
                  </button>
                )}
                <span className="sch-results-bar__sort-label">
                  {SORT_LABELS[sortBy]}
                </span>
              </span>
            </div>

            {/* ===== شبكة النتائج ===== */}
            <section className="sch-results" aria-live="polite">
              {filteredScholarships.length > 0 ? (
                <div className="sch-grid">
                  {filteredScholarships.map((s) => (
                    <ScholarshipCard key={s.id} s={s} user={user} favToggle={favToggle} favorites={favorites} />
                  ))}
                </div>
              ) : (
                <div className="sch-empty">
                  <span className="sch-empty__icon"><Inbox size={26} /></span>
                  <h3 className="sch-empty__title">ما لقينا منح تطابق بحثك</h3>
                  <p className="sch-empty__desc">
                    جرّب كلمات أقل أو ألغِ بعض الفلاتر — عندنا منح متنوعة لكل المراحل والدول.
                  </p>
                  <button type="button" className="sch-empty__btn" onClick={resetAllFilters}>
                    <RotateCcw size={15} />
                    <span>مسح كل الفلاتر</span>
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {/* ===== دعوة في نهاية الصفحة ===== */}
        <section className="sch-cta" aria-label="مساعدات إضافية">
          <div className="sch-cta__text">
            <span className="sch-cta__eyebrow">
              <TrendingUp size={14} aria-hidden="true" />
              <span>ما تعرف من وين تبدأ؟</span>
            </span>
            <h2 className="sch-cta__title">اكتشف التخصص المناسب لك أول</h2>
            <p className="sch-cta__desc">
              اختبار سريع يساعدك تحدد تخصصك، وبعده نعرض لك أبرز المنح المناسبة له.
            </p>
          </div>
          <Link href="/quiz" className="sch-cta__btn">
            <Flame size={16} />
            <span>ابدأ الاختبار</span>
            <ArrowLeft size={15} />
          </Link>
        </section>
      </div>
    </div>
  );
}
