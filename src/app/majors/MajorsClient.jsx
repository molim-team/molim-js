"use client";

import React, { useEffect, useMemo, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Clapperboard,
  Compass,
  Cpu,
  FlaskConical,
  GraduationCap,
  HardHat,
  HeartPulse,
  Layers,
  Lightbulb,
  Scale,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import Button from '../../components/ui/Button';

/* ===== المسارات الأكاديمية ===== */
const TRACKS = [
  { id: 'all', label: 'كل التخصصات', icon: Layers, chip: 'bg-[#1a3a6e] text-white border-[#1a3a6e]' },
  { id: 'tech', label: 'التقنية والذكاء الاصطناعي', icon: Cpu },
  { id: 'engineering', label: 'الهندسة والصناعة', icon: HardHat },
  { id: 'health', label: 'الطب والعلوم الصحية', icon: HeartPulse },
  { id: 'business', label: 'الأعمال والمالية', icon: Briefcase },
  { id: 'law', label: 'القانون والإنسانيات', icon: Scale },
  { id: 'media', label: 'الإعلام والتصميم', icon: Clapperboard },
  { id: 'science', label: 'العلوم والبحث العلمي', icon: FlaskConical },
];

// الأقراص السريعة في الهيرو (مختصرة عشان ما تزحم)
const QUICK_TRACKS = [
  { id: 'tech', label: 'التقنية', icon: Cpu },
  { id: 'engineering', label: 'الهندسة', icon: HardHat },
  { id: 'health', label: 'الطب', icon: HeartPulse },
  { id: 'business', label: 'الأعمال', icon: Briefcase },
];

// تسميات مختصرة تظهر على الجوال فقط عشان مسارات الأقراص ما تتقص
const TRACK_SHORT_LABELS = {
  tech: 'التقنية',
  engineering: 'الهندسة',
  health: 'الطب',
  business: 'الأعمال',
  law: 'القانون',
  media: 'الإعلام',
  science: 'العلوم',
};

const TRACK_BY_MAJOR = {
  cs_ai: 'tech',
  cs_soft: 'tech',
  cs_cyber: 'tech',
  cs_hw: 'tech',
  eng_civil: 'engineering',
  eng_arch: 'engineering',
  eng_elec: 'engineering',
  eng_mech: 'engineering',
  eng_chem: 'engineering',
  eng_environ: 'engineering',
  eng_food: 'engineering',
  space: 'engineering',
  agriculture: 'engineering',
  medicine: 'health',
  dentistry: 'health',
  pharmacy: 'health',
  nursing: 'health',
  med_lab: 'health',
  nutrition: 'health',
  business: 'business',
  economics: 'business',
  marketing: 'business',
  hotel: 'business',
  culinary: 'business',
  law: 'law',
  criminology: 'law',
  social: 'law',
  sociology: 'law',
  arts: 'law',
  education: 'law',
  security: 'law',
  media: 'media',
  design: 'media',
  film: 'media',
  science: 'science',
  biotech: 'science',
};

const TRACK_META = {
  all: {
    label: 'كل التخصصات',
    icon: Layers,
    accent: 'bg-[#1a3a6e]/10 text-[#1a3a6e] dark:bg-white/10 dark:text-sky-300',
    ring: 'hover:border-[#1a3a6e]/40',
  },
  tech: {
    label: 'التقنية والذكاء الاصطناعي',
    icon: Cpu,
    accent: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300',
    ring: 'hover:border-sky-300 dark:hover:border-sky-500/40',
  },
  engineering: {
    label: 'الهندسة والصناعة',
    icon: HardHat,
    accent: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
    ring: 'hover:border-amber-300 dark:hover:border-amber-500/40',
  },
  health: {
    label: 'الطب والعلوم الصحية',
    icon: HeartPulse,
    accent: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
    ring: 'hover:border-rose-300 dark:hover:border-rose-500/40',
  },
  business: {
    label: 'الأعمال والمالية',
    icon: Briefcase,
    accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
    ring: 'hover:border-emerald-300 dark:hover:border-emerald-500/40',
  },
  law: {
    label: 'القانون والإنسانيات',
    icon: Scale,
    accent: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300',
    ring: 'hover:border-indigo-300 dark:hover:border-indigo-500/40',
  },
  media: {
    label: 'الإعلام والتصميم',
    icon: Clapperboard,
    accent: 'bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-500/10 dark:text-fuchsia-300',
    ring: 'hover:border-fuchsia-300 dark:hover:border-fuchsia-500/40',
  },
  science: {
    label: 'العلوم والبحث العلمي',
    icon: FlaskConical,
    accent: 'bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-300',
    ring: 'hover:border-teal-300 dark:hover:border-teal-500/40',
  },
};

/* تطبيع عربي بسيط حتى يشتغل البحث مهما كتب الزائر "إختبار" أو "اختبار" */
const normalizeArabic = (value = '') =>
  String(value)
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\w\u0600-\u06FF\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const matchesQuery = (major, query) => {
  const words = normalizeArabic(query).split(' ').filter(Boolean);
  if (words.length === 0) return true;

  const haystack = normalizeArabic(
    [major.name, major.overview, major.market_future, ...(major.careers || [])]
      .filter(Boolean)
      .join(' ')
  );

  return words.every((word) => haystack.includes(word));
};

/* صياغة عربية سليمة لعدد العناصر (وظيفة / وظيفتان / وظائف) */
const firstSentence = (text = '', limit = 150) => {
  const clean = String(text).trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : limit)}…`;
};

/* ===== عنوان فرعي داخل تفاصيل التخصص ===== */
function SectionTitle({ icon: Icon, children }) {
  return (
    <h4 className="flex items-center gap-2 text-sm font-black text-[#1a3a6e] dark:text-white mb-3">
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#ff4500]/10 text-[#ff4500]">
        <Icon size={15} />
      </span>
      <span>{children}</span>
    </h4>
  );
}

function CheckList({ items = [], tone = 'primary' }) {
  const dot =
    tone === 'green'
      ? 'bg-emerald-500'
      : tone === 'red'
        ? 'bg-rose-500'
        : 'bg-[#ff4500]';
  return (
    <ul className="space-y-2.5">
      {items.map((item, index) => (
        <li
          key={index}
          className="flex items-start gap-2.5 text-[13px] md:text-sm leading-relaxed text-slate-700 dark:text-slate-300"
        >
          <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function CareerItem({ career }) {
  const [title, ...rest] = String(career).split(':');
  const description = rest.join(':').trim();
  return (
    <li className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
      <Briefcase
        size={15}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-[#ff4500]"
      />
      <span className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
        <span className="block font-bold text-slate-900 dark:text-white">
          {title}
        </span>
        {description && <span className="block mt-0.5">{description}</span>}
      </span>
    </li>
  );
}

function MajorsContent({ majorsData }) {
  const searchParams = useSearchParams();
  const linkedMajor = searchParams.get('major');

  // فتح التخصص القادم من رابط مباشر مثل ?major=engineering منذ أول رسم
  const [openKey, setOpenKey] = useState(linkedMajor);
  const [explorerOpen, setExplorerOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [activeTrack, setActiveTrack] = useState('all');

  // عدد المسارات محسوب من التخصصات نفسها
  const trackCount = useMemo(() => {
    const trackSet = new Set();
    majorsData.forEach((major) => {
      trackSet.add(TRACK_BY_MAJOR[major.id] || 'science');
    });
    return trackSet.size;
  }, [majorsData]);

  const counts = useMemo(() => {
    const next = { all: majorsData.length };
    majorsData.forEach((major) => {
      const track = TRACK_BY_MAJOR[major.id] || 'science';
      next[track] = (next[track] || 0) + 1;
    });
    return next;
  }, [majorsData]);

  /* التمرير إلى التخصص المفتوح من رابط مباشر */
  useEffect(() => {
    if (!linkedMajor) return undefined;

    const timer = setTimeout(() => {
      const element = document.getElementById(linkedMajor);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [linkedMajor]);

  const filteredMajors = useMemo(
    () =>
      majorsData.filter(
        (major) =>
          (activeTrack === 'all' ||
            (TRACK_BY_MAJOR[major.id] || 'science') === activeTrack) &&
          matchesQuery(major, query)
      ),
    [majorsData, activeTrack, query]
  );

  const toggleExplorer = () => {
    const willOpen = !explorerOpen;
    setExplorerOpen(willOpen);

    if (!willOpen) {
      document.getElementById('majors-explorer')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const resetFilters = () => {
    setActiveTrack('all');
    setQuery('');
  };

  const toggleMajor = (key) => {
    setOpenKey((previous) => (previous === key ? null : key));
  };

  const activeTrackLabel =
    TRACKS.find((track) => track.id === activeTrack)?.label || 'كل التخصصات';

  const submitSearch = (event) => {
    event.preventDefault();
    setExplorerOpen(true);
    document.getElementById('majors-explorer')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="mj-page">
      {/* ===== الهيرو (نفس شكل صفحة المنح) ===== */}
      <section className="mj-hero" aria-labelledby="mj-page-title">
        <div className="mj-hero__glow mj-hero__glow--start" aria-hidden="true" />
        <div className="mj-hero__glow mj-hero__glow--end" aria-hidden="true" />

        <div className="mj-hero__inner">
          <button
            type="button"
            onClick={toggleExplorer}
            aria-expanded={explorerOpen}
            aria-controls="majors-explorer"
            title={explorerOpen ? 'إخفاء التخصصات' : 'إظهار التخصصات'}
            className="mj-hero__eyebrow"
          >
            <Compass size={15} aria-hidden="true" />
            <span>
              {majorsData.length} تخصصاً في {trackCount} مسارات
            </span>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={`mj-hero__eyebrow-chevron ${
                explorerOpen ? 'is-open' : ''
              }`}
            />
          </button>

          <h1 id="mj-page-title" className="mj-hero__title">
            دليل <span className="mj-hero__title-accent">التخصصات</span>
          </h1>
          <p className="mj-hero__subtitle">
            اعرف كل تخصص قبل ما تختار: المواد اللي تدرسها، المهارات اللي تكتسبها،
            إيجابياته وسلبياته، ومستقبله في سوق العمل.
          </p>

          <form className="mj-search" role="search" onSubmit={submitSearch}>
            <Search size={19} className="mj-search__icon" aria-hidden="true" />
            <input
              type="text"
              className="mj-search__input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث عن تخصص... مثل: الذكاء الاصطناعي، الطب، التصميم"
              aria-label="ابحث داخل دليل التخصصات"
            />
            {query && (
              <button
                type="button"
                className="mj-search__clear"
                onClick={() => setQuery('')}
                aria-label="مسح البحث"
              >
                <X size={16} />
              </button>
            )}
            <button type="submit" className="mj-search__btn">
              <span>ابحث</span>
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
          </form>

          <div className="mj-quick" aria-label="بحث سريع">
            <span className="mj-quick__label">بحث سريع:</span>
            {QUICK_TRACKS.map((track) => {
              const Icon = track.icon;
              const active = activeTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  className={`mj-quick__chip ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => {
                    setActiveTrack(active ? 'all' : track.id);
                    setExplorerOpen(true);
                  }}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{track.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mj-container">
        {/* ===== المستكشف ===== */}
        <section
          id="majors-explorer"
          className="scroll-mt-24"
          aria-labelledby="majors-explorer-heading"
        >
          <div>
            <header className="mj-section-head">
              <span className="mj-section-head__icon">
                <Layers size={18} aria-hidden="true" />
              </span>
              <div className="mj-section-head__text">
                <h2 id="majors-explorer-heading" className="mj-section-head__title">
                  لاقِ التخصص اللي يشبهك
                </h2>
                <p className="mj-section-head__desc">
                  اختر المسار اللي يشدك، أو ابحث بالاسم، واضغط على أي تخصص
                  عشان تفتح دليله الكامل
                </p>
              </div>
            </header>
          </div>

          {explorerOpen && (
            <div id="majors-explorer-body">
          {/* المسارات */}
          <div
            aria-label="مسارات دليل التخصصات"
            className="mj-tracks"
          >
            {TRACKS.map((track) => {
              const Icon = track.icon;
              const isActive = activeTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveTrack(track.id)}
                  className={`mj-track ${isActive ? 'is-active' : ''}`}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span className="mj-track__label">{track.label}</span>
                  {TRACK_SHORT_LABELS[track.id] && (
                    <span className="mj-track__label-short">
                      {TRACK_SHORT_LABELS[track.id]}
                    </span>
                  )}
                  <span className="mj-track__count" dir="ltr">
                    {counts[track.id] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          {(query || activeTrack !== 'all') && (
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <p className="text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300" aria-live="polite">
                <span className="font-black text-slate-900 dark:text-white">
                  {filteredMajors.length}
                </span>{' '}
                تخصصاً في «{query ? 'نتائج البحث' : activeTrackLabel}»
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-[#ff4500] hover:text-[#e63e00] transition-colors"
              >
                <X size={14} aria-hidden="true" />
                <span>إلغاء التصفية</span>
              </button>
            </div>
          )}

          {/* البطاقات */}
          {filteredMajors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              {filteredMajors.map((major) => {
                const trackId = TRACK_BY_MAJOR[major.id] || 'science';
                const meta = TRACK_META[trackId] || TRACK_META.science;
                const Icon = meta.icon;
                const isOpen = openKey === major.id;

                return (
                  <article
                    key={major.id}
                    id={major.id}
                    className={`scroll-mt-28 rounded-2xl bg-white dark:bg-[#0f172a] border shadow-sm transition-all duration-200 ${
                      isOpen
                        ? 'md:col-span-2 border-[#ff4500]/50 shadow-lg ring-4 ring-[#ff4500]/5'
                        : `border-slate-200 dark:border-white/10 ${meta.ring} hover:-translate-y-0.5 hover:shadow-md`
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleMajor(major.id)}
                      aria-expanded={isOpen}
                      aria-controls={`major-panel-${major.id}`}
                      className="w-full text-right flex items-start gap-4 p-5 md:p-6 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4500]/40"
                    >
                      <span
                        className={`inline-flex items-center justify-center w-12 h-12 rounded-xl shrink-0 ${meta.accent}`}
                      >
                        <Icon size={24} />
                      </span>

                      <span className="flex-1 min-w-0">
                        <span className="block text-[11px] font-bold text-[#ff4500] mb-1">
                          {meta.label}
                        </span>
                        <span className="block text-lg md:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                          {major.name}
                        </span>
                        {!isOpen && (
                          <span className="block mt-1.5 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {firstSentence(major.overview, 150)}
                          </span>
                        )}
                      </span>

                      <span
                        className={`inline-flex items-center justify-center w-9 h-9 rounded-lg shrink-0 border transition-all duration-200 ${
                          isOpen
                            ? 'bg-[#ff4500] border-[#ff4500] text-white'
                            : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <ChevronDown
                          size={18}
                          className={`transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </button>

                    {isOpen && (
                      <div
                        id={`major-panel-${major.id}`}
                        className="px-5 md:px-6 pb-6"
                      >
                        <div className="border-t border-slate-100 dark:border-white/10 pt-6 space-y-7">
                          {/* نظرة عامة */}
                          <div>
                            <SectionTitle icon={BookOpen}>
                              نظرة عامة
                            </SectionTitle>
                            <p className="text-[13px] md:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                              {major.overview}
                            </p>
                          </div>

                          {/* المواد + المهارات */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="p-4 md:p-5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                              <SectionTitle icon={GraduationCap}>
                                المواد الأساسية
                              </SectionTitle>
                              <CheckList items={major.core_subjects} />
                            </div>
                            <div className="p-4 md:p-5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                              <SectionTitle icon={Lightbulb}>
                                المهارات المكتسبة
                              </SectionTitle>
                              <CheckList items={major.skills_acquired} />
                            </div>
                          </div>

                          {/* الإيجابيات والسلبيات */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="p-4 md:p-5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
                              <SectionTitle icon={CheckCircle2}>
                                الإيجابيات
                              </SectionTitle>
                              <CheckList items={major.pros} tone="green" />
                            </div>
                            <div className="p-4 md:p-5 rounded-xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20">
                              <SectionTitle icon={X}>السلبيات</SectionTitle>
                              <CheckList items={major.cons} tone="red" />
                            </div>
                          </div>

                          {/* مستقبل السوق */}
                          <div className="p-4 md:p-5 rounded-xl bg-[#1a3a6e]/[0.04] dark:bg-white/5 border border-[#1a3a6e]/10 dark:border-white/10">
                            <SectionTitle icon={TrendingUp}>
                              مستقبل السوق
                            </SectionTitle>
                            <p className="text-[13px] md:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                              {major.market_future}
                            </p>
                          </div>

                          {/* الوظائف */}
                          <div>
                            <SectionTitle icon={Briefcase}>
                              أبرز الوظائف المتاحة
                            </SectionTitle>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              {major.careers?.map((career, index) => (
                                <CareerItem key={index} career={career} />
                              ))}
                            </ul>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Button
                              href="/quiz"
                              variant="primary"
                              size="sm"
                            >
                              <Sparkles size={15} />
                              <span>هل هذا التخصص مناسب لك؟ اختبر نفسك</span>
                              <ArrowLeft size={15} />
                            </Button>
                            <button
                              type="button"
                              onClick={() => toggleMajor(major.id)}
                              className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-[#ff4500] transition-colors"
                            >
                              إغلاق الدليل
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="p-10 md:p-14 rounded-2xl bg-white dark:bg-[#0f172a] border border-dashed border-slate-300 dark:border-white/15 text-center">
              <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-400 dark:text-slate-500 mb-4">
                <Search size={26} />
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                ما وجدنا تخصصاً مطابقاً لبحثك
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
                جرّب كلمة أقصر أو مختلفة، أو تصفح كل التخصصات المتاحة.
              </p>
              <Button onClick={resetFilters} variant="primary" size="md">
                <Layers size={16} />
                <span>عرض كل التخصصات</span>
              </Button>
            </div>
          )}
            </div>
          )}

          {!explorerOpen && (
            <p className="text-center text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
              التخصصات مخفية حالياً — اضغط «{majorsData.length} تخصصاً في {trackCount} مسارات»
              فوق لإظهارها
            </p>
          )}
        </section>

        {/* ===== دعوة للاقتراح (بنفس بلوك المكتبة حرفياً) ===== */}
        <section className="rounded-3xl bg-gradient-to-br from-[#0f1f3d] via-[#1a3a6e] to-[#0f1f3d] text-white p-8 md:p-10 border border-white/10 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-right">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <BookOpenCheck size={15} />
              <span>دليل ينمو معك</span>
            </span>
            <h2 className="text-2xl font-black">ما لقيت التخصص اللي تحتاجه؟</h2>
            <p className="text-sm md:text-base text-slate-200 max-w-xl">
              اسأل مجتمع مُلم على تليجرام، أو اقترح علينا تخصصاً جديداً ونضيفه للدليل.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Button
              href="https://t.me/Molim_Team/4"
              external
              variant="primary"
              size="md"
            >
              <span>اسأل المجتمع</span>
              <ArrowLeft size={16} />
            </Button>
            <Button
              href="/contribute?type=major"
              variant="outline"
              size="md"
              className="!text-white !border-white/30 hover:!bg-white/10"
            >
              <span>اقترح تخصصاً</span>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function MajorsClient({ majorsData }) {
  return (
    <Suspense fallback={<div className="py-20 text-center text-slate-500">جاري التحميل...</div>}>
      <MajorsContent majorsData={majorsData} />
    </Suspense>
  );
}
